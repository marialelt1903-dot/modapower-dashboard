from rest_framework import viewsets
from .models import Tarifa, Cotizacion, GrupoElectrogeno, SolicitudPuestaMarcha, Garantia
from .serializers import (
    TarifaSerializer, CotizacionSerializer, 
    GrupoElectrogenoSerializer, SolicitudPuestaMarchaSerializer, GarantiaSerializer
)

class TarifaViewSet(viewsets.ModelViewSet):
    queryset = Tarifa.objects.all()
    serializer_class = TarifaSerializer

class CotizacionViewSet(viewsets.ModelViewSet):
    queryset = Cotizacion.objects.all()
    serializer_class = CotizacionSerializer

class GrupoElectrogenoViewSet(viewsets.ModelViewSet):
    queryset = GrupoElectrogeno.objects.all()
    serializer_class = GrupoElectrogenoSerializer
    lookup_field = 'serie'

class SolicitudPuestaMarchaViewSet(viewsets.ModelViewSet):
    queryset = SolicitudPuestaMarcha.objects.all().order_by('-fecha_creacion')
    serializer_class = SolicitudPuestaMarchaSerializer

class GarantiaViewSet(viewsets.ModelViewSet):
    queryset = Garantia.objects.all().order_by('-fecha_creacion')
    serializer_class = GarantiaSerializer
