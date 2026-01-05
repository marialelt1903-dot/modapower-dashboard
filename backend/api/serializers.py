from rest_framework import serializers
from .models import Tarifa, Cotizacion, GrupoElectrogeno, SolicitudPuestaMarcha, Garantia

class TarifaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarifa
        fields = '__all__'

class CotizacionSerializer(serializers.ModelSerializer):
    tarifa_details = TarifaSerializer(source='tarifa', read_only=True)
    subtotal = serializers.FloatField(read_only=True)
    igv = serializers.FloatField(read_only=True)
    total = serializers.FloatField(read_only=True)

    class Meta:
        model = Cotizacion
        fields = [
            'id', 'ruc', 'razon_social', 'tarifa', 'tarifa_details', 
            'fecha_emision', 'nombre_contacto', 'codigo_cliente', 'celular', 'correo',
            'subtotal', 'igv', 'total'
        ]

class GrupoElectrogenoSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrupoElectrogeno
        fields = '__all__'

class SolicitudPuestaMarchaSerializer(serializers.ModelSerializer):
    grupo_serie = serializers.CharField(source='grupo.serie', read_only=True)
    grupo_cliente = serializers.CharField(source='grupo.cliente', read_only=True)
    
    class Meta:
        model = SolicitudPuestaMarcha
        fields = '__all__'

class GarantiaSerializer(serializers.ModelSerializer):
    grupo_serie = serializers.CharField(source='grupo.serie', read_only=True)
    grupo_cliente = serializers.CharField(source='grupo.cliente', read_only=True)
    grupo_modelo = serializers.CharField(source='grupo.modelo', read_only=True)

    class Meta:
        model = Garantia
        fields = '__all__'
