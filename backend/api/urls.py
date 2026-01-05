from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TarifaViewSet, CotizacionViewSet, 
    GrupoElectrogenoViewSet, SolicitudPuestaMarchaViewSet, GarantiaViewSet
)

router = DefaultRouter()
router.register(r'tarifas', TarifaViewSet)
router.register(r'cotizaciones', CotizacionViewSet)
router.register(r'grupos', GrupoElectrogenoViewSet)
router.register(r'solicitudes', SolicitudPuestaMarchaViewSet)
router.register(r'garantias', GarantiaViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
