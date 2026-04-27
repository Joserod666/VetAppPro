"""Debug endpoint para verificar permisos"""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Canino

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def debug_caninos(request):
    user = request.user
    rol = getattr(user, 'rol', 'NO DEFINIDO')
    
    # Filtrar igual que en el ViewSet
    if rol == 'PROPIETARIO':
        caninos = Canino.objects.filter(propietario=user)
    else:
        caninos = Canino.objects.all()
    
    return Response({
        'user': user.username,
        'rol': rol,
        'caninos_count': caninos.count(),
        'caninos': list(caninos.values('id', 'nombre', 'raza', 'propietario_id'))
    })