"""Crear datos de ejemplo para VetApp Pro"""
from django.core.management.base import BaseCommand
from core.models import User, Canino, Servicio, Cita

class Command(BaseCommand):
    help = 'Crea datos de ejemplo'

    def handle(self, *args, **options):
        # Crear propietario
        propietario, _ = User.objects.get_or_create(
            username='juan_perez',
            defaults={
                'email': 'juan@test.com',
                'first_name': 'Juan',
                'last_name': 'Pérez',
                'rol': 'PROPIETARIO',
                'telefono': '555-123-4567'
            }
        )
        if propietario.pk:
            propietario.set_password('password123')
            propietario.save()

        # Crear veterinario
        veterinario, _ = User.objects.get_or_create(
            username='dr_ana',
            defaults={
                'email': 'ana@vetapp.com',
                'first_name': 'Ana',
                'last_name': 'López',
                'rol': 'VETERINARIO',
                'telefono': '555-987-6543'
            }
        )
        if veterinario.pk:
            veterinario.set_password('vetpass123')
            veterinario.save()

        # Crear caninos de ejemplo
        caninos_data = [
            {'nombre': 'Fido', 'raza': 'Labrador', 'edad': 3, 'chip': 'CHIP001'},
            {'nombre': 'Luna', 'raza': 'Husky Siberiano', 'edad': 2, 'chip': 'CHIP002'},
            {'nombre': 'Rocky', 'raza': 'Pastor Alemán', 'edad': 5, 'chip': 'CHIP003'},
            {'nombre': 'Mía', 'raza': 'Poodle', 'edad': 1, 'chip': 'CHIP004'},
            {'nombre': 'Buddy', 'raza': 'Golden Retriever', 'edad': 4, 'chip': 'CHIP005'},
        ]

        for c in caninos_data:
            Canino.objects.get_or_create(
                chip=c['chip'],
                defaults={
                    'nombre': c['nombre'],
                    'raza': c['raza'],
                    'edad': c['edad'],
                    'propietario': propietario
                }
            )

        # Crear servicios
        servicios_data = [
            {'nombre': 'Consulta General', 'categoria': 'SALUD', 'precio': 75000},
            {'nombre': 'Vacunación', 'categoria': 'SALUD', 'precio': 65000},
            {'nombre': 'Desparasitación', 'categoria': 'SALUD', 'precio': 35000},
            {'nombre': 'Baño y Corte', 'categoria': 'ESTETICA', 'precio': 50000},
            {'nombre': 'Corte de Uñas', 'categoria': 'ESTETICA', 'precio': 25000},
            {'nombre': 'Alimento Premium', 'categoria': 'NUTRICION', 'precio': 100000},
            {'nombre': 'Guardería por Día', 'categoria': 'GUARDERIA', 'precio': 70000},
            {'nombre': 'Hotel por Noche', 'categoria': 'HOTEL', 'precio': 80000},
            {'nombre': 'Cremación', 'categoria': 'FUNERARIOS', 'precio': 530000},
        ]

        for s in servicios_data:
            Servicio.objects.get_or_create(
                nombre=s['nombre'],
                defaults={
                    'categoria': s['categoria'],
                    'precio': s['precio'],
                    'descripcion': f'Servicio de {s["nombre"].lower()} para mascotas',
                    'activo': True
                }
            )

        # Crear algunas citas
        from datetime import date, time
        
        caninos = Canino.objects.all()[:2]
        servicios = Servicio.objects.all()[:3]
        
        if caninos and servicios:
            Cita.objects.get_or_create(
                canino=caninos[0],
                servicio=servicios[0],
                fecha=date(2026, 4, 28),
                hora=time(10, 0),
                defaults={'estado': 'PENDIENTE', 'notas': 'Primera cita de revisión'}
            )
            
            Cita.objects.get_or_create(
                canino=caninos[0] if len(caninos) > 1 else caninos[0],
                servicio=servicios[1] if len(servicios) > 1 else servicios[0],
                fecha=date(2026, 4, 29),
                hora=time(14, 30),
                defaults={'estado': 'CONFIRMADA', 'notas': 'Baño programado'}
            )

        self.stdout.write(self.style.SUCCESS('✓ Datos de ejemplo creados exitosamente'))
        self.stdout.write('')
        self.stdout.write('Usuarios:')
        self.stdout.write('  - juan_perez / password123 (PROPIETARIO)')
        self.stdout.write('  - dr_ana / vetpass123 (VETERINARIO)')