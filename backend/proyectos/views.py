from datetime import timedelta

from django.core.exceptions import ValidationError
from django_filters import rest_framework as filters
from rest_framework import mixins, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response

from .models import ATRASADO, Cliente, Comentario, Entregable, Estado, Prioridad, Proyecto, hoy
from .serializers import (
    ClienteSerializer, ComentarioSerializer, EntregableSerializer, ProyectoDetalleSerializer,
    ProyectoSerializer,
)


class ClienteViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer


class ProyectoFilter(filters.FilterSet):
    estado = filters.CharFilter(method='filtrar_estado')
    fecha_desde = filters.DateFilter(field_name='fecha_limite', lookup_expr='gte')
    fecha_hasta = filters.DateFilter(field_name='fecha_limite', lookup_expr='lte')

    class Meta:
        model = Proyecto
        fields = ['cliente', 'prioridad']

    def filtrar_estado(self, queryset, name, value):
        return queryset.por_estado_visual(value)


class ProyectoViewSet(viewsets.ModelViewSet):
    queryset = Proyecto.objects.select_related('cliente').prefetch_related(
        'entregables__archivos', 'comentarios'
    )
    filterset_class = ProyectoFilter
    search_fields = ['nombre', 'descripcion', 'entregables__titulo']
    http_method_names = ['get', 'post', 'put', 'head', 'options']

    def get_serializer_class(self):
        return ProyectoSerializer if self.action == 'list' else ProyectoDetalleSerializer

    @action(detail=True, methods=['post'], url_path='cambiar-estado')
    def cambiar_estado(self, request, pk=None):
        proyecto = self.get_object()
        try:
            proyecto.cambiar_estado(request.data.get('estado'))
        except ValidationError as error:
            return Response(error.message_dict, status=400)
        except (KeyError, ValueError):
            return Response({'estado': ['Estado no válido.']}, status=400)
        return Response(ProyectoDetalleSerializer(proyecto).data)


class EntregableViewSet(viewsets.ModelViewSet):
    queryset = Entregable.objects.prefetch_related('archivos')
    serializer_class = EntregableSerializer
    http_method_names = ['get', 'post', 'patch', 'head', 'options']


class ComentarioViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = Comentario.objects.all()
    serializer_class = ComentarioSerializer


@api_view(['GET'])
def tablero(request):
    """Resumen para los gráficos y alertas de entregas atrasadas o por vencer."""
    proyectos = list(Proyecto.objects.prefetch_related('entregables'))
    por_estado = {e: 0 for e in [*Estado.values, ATRASADO]}
    por_prioridad = {p: 0 for p in Prioridad.values}
    for p in proyectos:
        por_estado[p.estado_visual()] += 1
        por_prioridad[p.prioridad] += 1
    promedio = round(sum(p.progreso() for p in proyectos) / len(proyectos)) if proyectos else 0

    pendientes = Entregable.objects.select_related('proyecto').filter(
        estado=Entregable.PENDIENTE, fecha_entrega__lte=hoy() + timedelta(days=3)
    ).exclude(proyecto__estado=Estado.FINALIZADO)
    alertas = [
        {
            'proyecto_id': e.proyecto_id,
            'proyecto': e.proyecto.nombre,
            'entregable': e.titulo,
            'fecha': e.fecha_entrega,
            'dias': (e.fecha_entrega - hoy()).days,
        }
        for e in pendientes
    ]
    return Response({
        'total_proyectos': len(proyectos),
        'progreso_promedio': promedio,
        'por_estado': por_estado,
        'por_prioridad': por_prioridad,
        'atrasadas': [a for a in alertas if a['dias'] < 0],
        'proximas': [a for a in alertas if a['dias'] >= 0],
    })
