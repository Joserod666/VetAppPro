"""VetApp Pro - Serializers"""
from rest_framework import serializers
from .models import User, Canino, Servicio, Cita, HistoriaClinica, Adjunto, Vacuna, Factura, Pago, Receta


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'rol', 'telefono', 'direccion']
        extra_kwargs = {'password': {'write_only': True}}


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'rol', 'telefono', 'direccion']

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class CaninoSerializer(serializers.ModelSerializer):
    propietario_nombre = serializers.CharField(source='propietario.get_full_name', read_only=True)

    class Meta:
        model = Canino
        fields = ['id', 'nombre', 'raza', 'edad', 'chip', 'foto_url', 'propietario', 'propietario_nombre', 'created_at']
        extra_kwargs = {
            'propietario': {'read_only': True},
            'foto_url': {'required': False, 'allow_blank': True},
            'chip': {'required': False, 'allow_blank': True},
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if 'foto_url' in self.fields:
            self.fields['foto_url'] = serializers.CharField(required=False, allow_blank=True)


class ServicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Servicio
        fields = ['id', 'nombre', 'categoria', 'precio', 'descripcion', 'activo']


class CitaSerializer(serializers.ModelSerializer):
    canino_nombre = serializers.CharField(source='canino.nombre', read_only=True)
    servicio_nombre = serializers.CharField(source='servicio.nombre', read_only=True)
    profesional_nombre = serializers.CharField(source='profesional.get_full_name', read_only=True)

    class Meta:
        model = Cita
        fields = ['id', 'canino', 'canino_nombre', 'servicio', 'servicio_nombre', 'profesional', 'profesional_nombre', 'fecha', 'hora', 'estado', 'notas', 'created_at']
        extra_kwargs = {
            'profesional': {'required': False}
        }


class HistoriaClinicaSerializer(serializers.ModelSerializer):
    canino_nombre = serializers.CharField(source='canino.nombre', read_only=True)
    veterinario_nombre = serializers.CharField(source='veterinario.get_full_name', read_only=True)

    class Meta:
        model = HistoriaClinica
        fields = ['id', 'canino', 'canino_nombre', 'veterinario', 'veterinario_nombre', 'cita', 'fecha', 'motivo', 'diagnostico', 'tratamiento', 'observaciones', 'recomendaciones', 'created_at']


class RecetaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receta
        fields = ['id', 'historia', 'fecha', 'medicamentos', 'dosis', 'frecuencia', 'duracion', 'instrucciones']


class AdjuntoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Adjunto
        fields = ['id', 'historia', 'nombre_archivo', 'tipo_archivo', 'archivo_url', 'uploaded_at']


class VacunaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vacuna
        fields = ['id', 'canino', 'nombre', 'fecha_aplicacion', 'proxima_dosis', 'created_at']


class FacturaSerializer(serializers.ModelSerializer):
    cita_canino = serializers.CharField(source='cita.canino.nombre', read_only=True)

    class Meta:
        model = Factura
        fields = ['id', 'cita', 'cita_canino', 'monto', 'estado', 'fecha_emitida']


class PagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pago
        fields = ['id', 'factura', 'monto', 'metodo', 'fecha']