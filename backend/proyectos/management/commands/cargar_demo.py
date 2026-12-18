from datetime import timedelta

from django.core.management.base import BaseCommand

from proyectos.models import Cliente, Entregable, Estado, Prioridad, Proyecto, hoy


class Command(BaseCommand):
    help = 'Carga clientes, proyectos y entregables de ejemplo (solo si la base está vacía).'

    def handle(self, *args, **options):
        if Cliente.objects.exists():
            self.stdout.write('La base ya tiene datos, no se cargó nada.')
            return

        d = lambda dias: hoy() + timedelta(days=dias)  # noqa: E731
        ana = Cliente.objects.create(nombre='Ana Torres', email='ana@cafeandino.cl', empresa='Café Andino')
        luis = Cliente.objects.create(nombre='Luis Rojas', email='luis@rojasabogados.cl', empresa='Rojas Abogados')
        marta = Cliente.objects.create(nombre='Marta Díaz', email='marta@ecotienda.cl', empresa='EcoTienda')

        datos = [
            (ana, 'Sitio web Café Andino', 'Sitio informativo con menú, galería y formulario de contacto.',
             Prioridad.ALTA, Estado.EN_PROGRESO, -20, 10,
             [('Maqueta en Figma', -12, True), ('Página de inicio', -2, False), ('Formulario de contacto', 2, False)]),
            (luis, 'Logo y papelería', 'Diseño de logotipo, tarjetas de presentación y hoja carta.',
             Prioridad.MEDIA, Estado.FINALIZADO, -40, -5,
             [('Propuestas de logo', -30, True), ('Papelería final', -8, True)]),
            (marta, 'Tienda en línea EcoTienda', 'Catálogo de productos con carrito de compras y pagos.',
             Prioridad.ALTA, Estado.EN_PROGRESO, -10, 30,
             [('Catálogo de productos', 5, False), ('Carrito de compras', 15, False), ('Integración de pagos', 25, False)]),
            (ana, 'Campaña en redes sociales', 'Publicaciones semanales para Instagram durante un mes.',
             Prioridad.BAJA, Estado.PENDIENTE, 3, 35,
             [('Calendario de publicaciones', 7, False)]),
        ]
        for cliente, nombre, desc, prioridad, estado, inicio, limite, entregables in datos:
            proyecto = Proyecto.objects.create(
                cliente=cliente, nombre=nombre, descripcion=desc, prioridad=prioridad,
                estado=estado, fecha_inicio=d(inicio), fecha_limite=d(limite),
            )
            for titulo, dias, entregado in entregables:
                e = Entregable.objects.create(
                    proyecto=proyecto, titulo=titulo, fecha_entrega=d(dias),
                    estado=Entregable.ENTREGADO if entregado else Entregable.PENDIENTE,
                )
                e.archivos.create(nombre=f'{titulo.lower().replace(" ", "-")}.pdf', tamano_kb=850)
            proyecto.comentarios.create(texto='Gracias por el avance, quedamos atentos a la próxima entrega.')

        self.stdout.write(self.style.SUCCESS('Datos de demostración cargados.'))
