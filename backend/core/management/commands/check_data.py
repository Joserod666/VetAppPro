from django.core.management.base import BaseCommand
from core.models import User, Canino, Servicio, Cita

class Command(BaseCommand):
    help = 'Verificar datos en la base de datos'

    def handle(self, *args, **options):
        users = User.objects.all()
        print(f'Usuarios: {users.count()}')
        for u in users:
            print(f'  - {u.username} ({u.rol})')
        
        caninos = Canino.objects.all()
        print(f'\nCaninos: {caninos.count()}')
        for c in caninos:
            print(f'  - {c.nombre} ({c.raza}) - Propietario: {c.propietario.username}')
        
        servicios = Servicio.objects.all()
        print(f'\nServicios: {servicios.count()}')
        for s in servicios:
            print(f'  - {s.nombre} ({s.categoria}) - ${s.precio}')
        
        citas = Cita.objects.all()
        print(f'\nCitas: {citas.count()}')
        for c in citas:
            print(f'  - {c.canino.nombre} - {c.servicio.nombre} - {c.fecha} {c.hora} ({c.estado})')