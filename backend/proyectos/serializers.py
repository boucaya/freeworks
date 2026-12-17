from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import ArchivoSimulado, Cliente, Comentario, Entregable, Proyecto


class ValidarConModeloMixin:
    """Aplica las reglas de negocio de Model.clean() y devuelve los errores por campo."""

    def validate(self, attrs):
        instancia = self.instance or self.Meta.model()
        for campo, valor in attrs.items():
            if campo != 'archivos':
                setattr(instancia, campo, valor)
        try:
            instancia.clean()
        except DjangoValidationError as error:
            raise serializers.ValidationError(
                error.message_dict if hasattr(error, 'error_dict') else {'non_field_errors': error.messages}
            )
        return attrs


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = ['id', 'nombre', 'email', 'empresa']


class ArchivoSimuladoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArchivoSimulado
        fields = ['id', 'nombre', 'tamano_kb']


class EntregableSerializer(ValidarConModeloMixin, serializers.ModelSerializer):
    archivos = ArchivoSimuladoSerializer(many=True, required=False)
    atrasado = serializers.BooleanField(source='esta_atrasado', read_only=True)

    class Meta:
        model = Entregable
        fields = ['id', 'proyecto', 'titulo', 'descripcion', 'fecha_entrega', 'estado', 'atrasado', 'archivos']

    def create(self, validated_data):
        archivos = validated_data.pop('archivos', [])
        entregable = Entregable.objects.create(**validated_data)
        for archivo in archivos:
            ArchivoSimulado.objects.create(entregable=entregable, **archivo)
        return entregable


class ComentarioSerializer(ValidarConModeloMixin, serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = ['id', 'proyecto', 'texto', 'creado']


class ProyectoSerializer(ValidarConModeloMixin, serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source='cliente.nombre', read_only=True)
    progreso = serializers.IntegerField(read_only=True)
    estado_visual = serializers.CharField(read_only=True)

    class Meta:
        model = Proyecto
        fields = [
            'id', 'nombre', 'descripcion', 'cliente', 'cliente_nombre', 'prioridad', 'estado',
            'estado_visual', 'fecha_inicio', 'fecha_limite', 'progreso',
        ]
        read_only_fields = ['estado']


class ProyectoDetalleSerializer(ProyectoSerializer):
    entregables = EntregableSerializer(many=True, read_only=True)
    comentarios = ComentarioSerializer(many=True, read_only=True)

    class Meta(ProyectoSerializer.Meta):
        fields = ProyectoSerializer.Meta.fields + ['entregables', 'comentarios']
