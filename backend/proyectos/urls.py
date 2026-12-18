from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register('clientes', views.ClienteViewSet)
router.register('proyectos', views.ProyectoViewSet)
router.register('entregables', views.EntregableViewSet)
router.register('comentarios', views.ComentarioViewSet)

urlpatterns = [
    path('tablero/', views.tablero),
    path('', include(router.urls)),
]
