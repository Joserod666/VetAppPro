"""VetApp Pro - Modelos del Sistema"""
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class Rol(models.TextChoices):
    PROPIETARIO = 'PROPIETARIO', 'Propietario'
    VETERINARIO = 'VETERINARIO', 'Veterinario'
    AUXILIAR = 'AUXILIAR', 'Auxiliar'
    PELUQUERO = 'PELUQUERO', 'Peluquero'
    ADMIN = 'ADMIN', 'Administrador'


class User(AbstractUser):
    rol = models.CharField(max_length=20, choices=Rol.choices, default=Rol.PROPIETARIO)
    telefono = models.CharField(max_length=20, blank=True, null=True)
    direccion = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'usuario'


class Canino(models.Model):
    nombre = models.CharField(max_length=100)
    raza = models.CharField(max_length=100)
    edad = models.PositiveIntegerField()
    chip = models.CharField(max_length=50, unique=True, blank=True, null=True)
    foto_url = models.CharField(max_length=50000, blank=True, null=True)
    propietario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='caninos')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'canino'


class Servicio(models.Model):
    class Categoria(models.TextChoices):
        SALUD = 'SALUD', 'Salud'
        ESTETICA = 'ESTETICA', 'Estética'
        NUTRICION = 'NUTRICION', 'Nutrición'
        GUARDERIA = 'GUARDERIA', 'Guardería'
        HOTEL = 'HOTEL', 'Hotel'
        FUNERARIOS = 'FUNERARIOS', 'Servicios Funerarios'

    nombre = models.CharField(max_length=100)
    categoria = models.CharField(max_length=20, choices=Categoria.choices)
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    descripcion = models.TextField(blank=True)
    activo = models.BooleanField(default=True)

    class Meta:
        db_table = 'servicio'


class Cita(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = 'PENDIENTE', 'Pendiente'
        CONFIRMADA = 'CONFIRMADA', 'Confirmada'
        CANCELADA = 'CANCELADA', 'Cancelada'

    canino = models.ForeignKey(Canino, on_delete=models.CASCADE, related_name='citas')
    servicio = models.ForeignKey(Servicio, on_delete=models.CASCADE, related_name='citas')
    profesional = models.ForeignKey(User, on_delete=models.SET_NULL, related_name='citas_atendidas', blank=True, null=True)
    fecha = models.DateField()
    hora = models.TimeField()
    estado = models.CharField(max_length=20, choices=Estado.choices, default=Estado.PENDIENTE)
    notas = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cita'
        unique_together = ['canino', 'fecha', 'hora']


class HistoriaClinica(models.Model):
    canino = models.ForeignKey(Canino, on_delete=models.CASCADE, related_name='historias')
    veterinario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='atenciones')
    cita = models.ForeignKey(Cita, on_delete=models.SET_NULL, related_name='historia', blank=True, null=True)
    fecha = models.DateTimeField(default=timezone.now)
    motivo = models.TextField()
    diagnostico = models.TextField()
    tratamiento = models.TextField()
    observaciones = models.TextField(blank=True)
    recomendaciones = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'historia_clinica'
        ordering = ['-fecha']


class Receta(models.Model):
    historia = models.ForeignKey(HistoriaClinica, on_delete=models.CASCADE, related_name='recetas')
    fecha = models.DateTimeField(default=timezone.now)
    medicamentos = models.TextField()
    dosis = models.TextField()
    frecuencia = models.TextField()
    duracion = models.TextField()
    instrucciones = models.TextField(blank=True)

    class Meta:
        db_table = 'receta'


class Adjunto(models.Model):
    historia = models.ForeignKey(HistoriaClinica, on_delete=models.CASCADE, related_name='adjuntos')
    nombre_archivo = models.CharField(max_length=255)
    tipo_archivo = models.CharField(max_length=50)
    archivo_url = models.URLField(blank=True, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'adjunto'


class Vacuna(models.Model):
    canino = models.ForeignKey(Canino, on_delete=models.CASCADE, related_name='vacunas')
    nombre = models.CharField(max_length=100)
    fecha_aplicacion = models.DateField()
    proxima_dosis = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'vacuna'


class Factura(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = 'PENDIENTE', 'Pendiente'
        PAGADA = 'PAGADA', 'Pagada'
        CANCELADA = 'CANCELADA', 'Cancelada'

    cita = models.OneToOneField(Cita, on_delete=models.CASCADE, related_name='factura')
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    estado = models.CharField(max_length=20, choices=Estado.choices, default=Estado.PENDIENTE)
    fecha_emitida = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'factura'


class Pago(models.Model):
    class Metodo(models.TextChoices):
        EFECTIVO = 'EFECTIVO', 'Efectivo'
        TARJETA = 'TARJETA', 'Tarjeta'
        TRANSFERENCIA = 'TRANSFERENCIA', 'Transferencia'

    factura = models.ForeignKey(Factura, on_delete=models.CASCADE, related_name='pagos')
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    metodo = models.CharField(max_length=20, choices=Metodo.choices)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'pago'