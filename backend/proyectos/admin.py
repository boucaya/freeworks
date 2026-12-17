from django.contrib import admin

from .models import ArchivoSimulado, Cliente, Comentario, Entregable, Proyecto

admin.site.register([Cliente, Proyecto, Entregable, ArchivoSimulado, Comentario])
