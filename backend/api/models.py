from django.db import models

class Tarifa(models.Model):
    lugar = models.CharField(max_length=200)
    precio_base = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.lugar} - S/ {self.precio_base}"

class Cotizacion(models.Model):
    ruc = models.CharField(max_length=11)
    razon_social = models.CharField(max_length=200)
    tarifa = models.ForeignKey(Tarifa, on_delete=models.PROTECT)
    fecha_emision = models.DateField(auto_now_add=True)
    nombre_contacto = models.CharField(max_length=200, blank=True, null=True)
    codigo_cliente = models.CharField(max_length=50, blank=True, null=True)
    celular = models.CharField(max_length=20, blank=True, null=True)
    correo = models.EmailField(blank=True, null=True)

    def __str__(self):
        return f"{self.ruc} - {self.razon_social}"

    @property
    def subtotal(self):
        return float(self.tarifa.precio_base)

    @property
    def igv(self):
        return self.subtotal * 0.18

    @property
    def total(self):
        return self.subtotal + self.igv

class GrupoElectrogeno(models.Model):
    serie = models.CharField(max_length=50, unique=True)
    cliente = models.CharField(max_length=200)
    modelo = models.CharField(max_length=100)
    fecha_venta = models.DateField(blank=True, null=True)

    def __str__(self):
        return f"{self.serie} - {self.cliente}"

class SolicitudPuestaMarcha(models.Model):
    ESTADOS = [
        ('RECIBIDO', 'Recibido'),
        ('EN_PROCESO', 'En Proceso'),
        ('ATENDIDO', 'Atendido'),
    ]
    grupo = models.ForeignKey(GrupoElectrogeno, on_delete=models.CASCADE)
    nombre_contacto = models.CharField(max_length=200)
    celular = models.CharField(max_length=20)
    correo = models.EmailField()
    estado = models.CharField(max_length=20, choices=ESTADOS, default='RECIBIDO')
    informe_adjunto = models.FileField(upload_to='informes_pm/', blank=True, null=True)
    fecha_creacion = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"PM-{self.grupo.serie} ({self.estado})"

class Garantia(models.Model):
    ESTADOS = [
        ('RECIBIDO', 'Recibido'),
        ('EN_PROCESO', 'En Proceso'),
        ('ATENDIDO', 'Atendido'),
    ]
    DICTAMEN = [
        ('PENDIENTE', 'Pendiente'),
        ('PROCEDE', 'Procede'),
        ('NO_PROCEDE', 'No Procede'),
    ]
    grupo = models.ForeignKey(GrupoElectrogeno, on_delete=models.CASCADE)
    nombre_contacto = models.CharField(max_length=200)
    celular = models.CharField(max_length=20)
    correo = models.EmailField()
    observaciones = models.TextField()
    procede = models.CharField(max_length=20, choices=DICTAMEN, default='PENDIENTE')
    estado = models.CharField(max_length=20, choices=ESTADOS, default='RECIBIDO')
    informe_adjunto = models.FileField(upload_to='informes_garantia/', blank=True, null=True)
    fecha_creacion = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"GAR-{self.grupo.serie} ({self.estado})"
