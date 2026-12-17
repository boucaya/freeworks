from django.core.exceptions import ValidationError
from django.core.validators import (
    MaxLengthValidator, MaxValueValidator, MinLengthValidator, MinValueValidator, RegexValidator,
)
from django.db import models
from django.db.models import Exists, OuterRef, Q
from django.utils import timezone


def hoy():
    return timezone.localdate()


class Cliente(models.Model):
    nombre = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    empresa = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Prioridad(models.TextChoices):
    ALTA = 'ALTA', 'Alta'
    MEDIA = 'MEDIA', 'Media'
    BAJA = 'BAJA', 'Baja'


class Estado(models.TextChoices):
    PENDIENTE = 'PENDIENTE', 'Pendiente'
    EN_PROGRESO = 'EN_PROGRESO', 'En progreso'
    FINALIZADO = 'FINALIZADO', 'Finalizado'


ATRASADO = 'ATRASADO'

# Transiciones permitidas para el cambio manual de estado
TRANSICIONES = {
    Estado.PENDIENTE: [Estado.EN_PROGRESO],
    Estado.EN_PROGRESO: [Estado.PENDIENTE, Estado.FINALIZADO],
    Estado.FINALIZADO: [Estado.EN_PROGRESO],
}


class ProyectoQuerySet(models.QuerySet):
    def atrasados(self):
        """No finalizados con fecha límite vencida o con algún entregable atrasado."""
        entregable_atrasado = Entregable.objects.filter(
            proyecto=OuterRef('pk'), estado=Entregable.PENDIENTE, fecha_entrega__lt=hoy()
        )
        return self.exclude(estado=Estado.FINALIZADO).filter(
            Q(fecha_limite__lt=hoy()) | Exists(entregable_atrasado)
        )

    def por_estado_visual(self, estado):
        if estado == ATRASADO:
            return self.atrasados()
        qs = self.filter(estado=estado)
        if estado == Estado.FINALIZADO:
            return qs
        return qs.exclude(pk__in=self.model.objects.atrasados().values('pk'))


class Proyecto(models.Model):
    cliente = models.ForeignKey(Cliente, on_delete=models.CASCADE, related_name='proyectos')
    nombre = models.CharField(max_length=150, validators=[MinLengthValidator(3)])
    descripcion = models.TextField(validators=[MinLengthValidator(10)])
    prioridad = models.CharField(max_length=10, choices=Prioridad.choices, default=Prioridad.MEDIA)
    estado = models.CharField(max_length=12, choices=Estado.choices, default=Estado.PENDIENTE)
    fecha_inicio = models.DateField()
    fecha_limite = models.DateField()
    creado = models.DateTimeField(auto_now_add=True)

    objects = ProyectoQuerySet.as_manager()

    class Meta:
        ordering = ['fecha_limite', 'id']

    def __str__(self):
        return self.nombre

    def clean(self):
        for campo in ('fecha_inicio', 'fecha_limite'):
            fecha = getattr(self, campo)
            if fecha and not 2000 <= fecha.year <= 2100:
                raise ValidationError({campo: 'La fecha debe estar entre los años 2000 y 2100.'})
        if self.fecha_inicio and self.fecha_limite:
            if self.fecha_limite < self.fecha_inicio:
                raise ValidationError(
                    {'fecha_limite': 'La fecha límite no puede ser anterior a la fecha de inicio.'}
                )
            if self.pk and self.entregables.exclude(
                fecha_entrega__range=(self.fecha_inicio, self.fecha_limite)
            ).exists():
                raise ValidationError(
                    {'fecha_limite': 'Hay entregables fuera del nuevo rango de fechas.'}
                )

    def progreso(self):
        """Porcentaje de entregables entregados."""
        entregables = list(self.entregables.all())
        if not entregables:
            return 0
        entregados = sum(1 for e in entregables if e.estado == Entregable.ENTREGADO)
        return round(entregados * 100 / len(entregables))

    def esta_atrasado(self):
        if self.estado == Estado.FINALIZADO:
            return False
        return self.fecha_limite < hoy() or any(e.esta_atrasado() for e in self.entregables.all())

    def estado_visual(self):
        return ATRASADO if self.esta_atrasado() else self.estado

    def cambiar_estado(self, nuevo):
        if nuevo not in TRANSICIONES[self.estado]:
            raise ValidationError(
                {'estado': f'No se puede pasar de {self.get_estado_display()} a {Estado(nuevo).label}.'}
            )
        if nuevo == Estado.FINALIZADO and self.progreso() < 100:
            raise ValidationError(
                {'estado': 'Para finalizar, todos los entregables deben estar entregados.'}
            )
        self.estado = nuevo
        self.save(update_fields=['estado'])


class Entregable(models.Model):
    PENDIENTE = 'PENDIENTE'
    ENTREGADO = 'ENTREGADO'
    ESTADOS = [(PENDIENTE, 'Pendiente'), (ENTREGADO, 'Entregado')]

    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='entregables')
    titulo = models.CharField(max_length=150, validators=[MinLengthValidator(3)])
    descripcion = models.TextField(blank=True)
    fecha_entrega = models.DateField()
    estado = models.CharField(max_length=10, choices=ESTADOS, default=PENDIENTE)

    class Meta:
        ordering = ['fecha_entrega', 'id']

    def __str__(self):
        return self.titulo

    def clean(self):
        if self.proyecto.estado == Estado.FINALIZADO:
            raise ValidationError('No se pueden modificar entregables de un proyecto finalizado.')
        p = self.proyecto
        if self.fecha_entrega and not p.fecha_inicio <= self.fecha_entrega <= p.fecha_limite:
            raise ValidationError(
                {'fecha_entrega': f'Debe estar entre {p.fecha_inicio:%d-%m-%Y} y {p.fecha_limite:%d-%m-%Y}.'}
            )

    def esta_atrasado(self):
        return self.estado == self.PENDIENTE and self.fecha_entrega < hoy()


class ArchivoSimulado(models.Model):
    """Archivo simulado: solo se guarda el nombre y el tamaño."""

    entregable = models.ForeignKey(Entregable, on_delete=models.CASCADE, related_name='archivos')
    nombre = models.CharField(
        max_length=150,
        validators=[RegexValidator(r'^[\w\-. ()]+\.\w{1,5}$', 'El nombre debe tener una extensión (ej: informe.pdf).')],
    )
    tamano_kb = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(51200)])

    def __str__(self):
        return self.nombre


class Comentario(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='comentarios')
    texto = models.TextField(validators=[MinLengthValidator(5), MaxLengthValidator(1000)])
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-creado']

    def __str__(self):
        return self.texto[:40]
