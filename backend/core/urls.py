"""VetApp Pro - URLs"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, CaninoViewSet, ServicioViewSet, CitaViewSet,
    HistoriaClinicaViewSet, AdjuntoViewSet, VacunaViewSet,
    FacturaViewSet, PagoViewSet, RecetaViewSet
)

router = DefaultRouter()
router.register('usuarios', UserViewSet)
router.register('caninos', CaninoViewSet)
router.register('servicios', ServicioViewSet)
router.register('citas', CitaViewSet)
router.register('historias', HistoriaClinicaViewSet)
router.register('adjuntos', AdjuntoViewSet)
router.register('vacunas', VacunaViewSet)
router.register('facturas', FacturaViewSet)
router.register('pagos', PagoViewSet)
router.register('recetas', RecetaViewSet)

urlpatterns = [
    path('', include(router.urls)),
]