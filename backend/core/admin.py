"""VetApp Pro - Admin"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Canino, Servicio, Cita, HistoriaClinica, Adjunto, Vacuna, Factura, Pago


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'rol')
    list_filter = ('rol', 'is_staff', 'is_superuser')
    fieldsets = BaseUserAdmin.fieldsets + (('Información VetApp', {'fields': ('rol', 'telefono', 'direccion')}),)


@admin.register(Canino)
class CaninoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'raza', 'edad', 'chip', 'propietario')
    search_fields = ('nombre', 'chip')


@admin.register(Servicio)
class ServicioAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'categoria', 'precio', 'activo')
    list_filter = ('categoria', 'activo')


@admin.register(Cita)
class CitaAdmin(admin.ModelAdmin):
    list_display = ('canino', 'servicio', 'fecha', 'hora', 'estado')
    list_filter = ('estado', 'servicio')


@admin.register(HistoriaClinica)
class HistoriaClinicaAdmin(admin.ModelAdmin):
    list_display = ('canino', 'veterinario', 'fecha', 'motivo')
    list_filter = ('fecha',)


@admin.register(Vacuna)
class VacunaAdmin(admin.ModelAdmin):
    list_display = ('canino', 'nombre', 'fecha_aplicacion', 'proxima_dosis')


@admin.register(Factura)
class FacturaAdmin(admin.ModelAdmin):
    list_display = ('cita', 'monto', 'estado')


@admin.register(Pago)
class PagoAdmin(admin.ModelAdmin):
    list_display = ('factura', 'monto', 'metodo', 'fecha')