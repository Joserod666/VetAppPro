# VetApp Pro - Sistema de Gestión Veterinaria

Plataforma web para gestión integral de servicios veterinarios.

## Requisitos

- Python 3.10+
- Node.js 18+
- npm

## Configuración Inicial

### 1. Clonar e instalar backend

```powershell
cd VetAppPro/backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Copiar archivo de configuración
copy .env.example .env

# Generar migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate

# Crear superusuario (para admin)
python manage.py createsuperuser
```

### 2. Instalar frontend

```powershell
cd VetAppPro/frontend
npm install
```

## Ejecutar la Aplicación

### Terminal 1 - Backend (Puerto 8000)

```powershell
cd VetAppPro/backend
python manage.py runserver
```

### Terminal 2 - Frontend (Puerto 5173)

```powershell
cd VetAppPro/frontend
npm run dev
```

### Acceder

- **Frontend**: http://localhost:5173
- **Admin Django**: http://localhost:8000/admin

## Ejecutar Tests

```powershell
cd VetAppPro/backend
pytest
# o
python manage.py test
```

## Usuarios de Prueba

Crear en el admin o via API:

| Rol | Descripción |
|-----|-------------|
| PROPIETARIO | Dueño del canino |
| VETERINARIO | Médico veterinario |
| AUXILIAR | Asistente |
| PELUQUERO | Estilista canino |
| ADMIN | Administrador |

### Registro via API

```bash
curl -X POST http://localhost:8000/api/usuarios/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "propietario1",
    "email": "prop@test.com",
    "password": "pass123",
    "first_name": "Juan",
    "last_name": "Pérez",
    "rol": "PROPIETARIO"
  }'
```

### Login

```bash
curl -X POST http://localhost:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "propietario1", "password": "pass123"}'
```

Response:
```json
{
  "access": "eyJ0eXAiOiJKV1Q...",
  "refresh": "eyJ0eXAiOiJKV1Q..."
}
```

## API Endpoints

| Método | Endpoint | Descripción |
|--------|---------|-------------|
| POST | /api/token/ | Login obtener tokens |
| POST | /api/token/refresh/ | Refrescar access token |
| GET | /api/usuarios/me/ | Usuario actual |
| GET | /api/usuarios/stats/ | Estadísticas dashboard |
| POST | /api/usuarios/register/ | Registrar usuario |
| GET/POST | /api/caninos/ | Listar/Crear pacientes |
| GET/POST | /api/citas/ | Listar/Crear citas |
| POST | /api/citas/{id}/confirmar/ | Confirmar cita |
| POST | /api/citas/{id}/cancelar/ | Cancelar cita |
| POST | /api/citas/{id}/completar/ | Completar cita (genera factura + historia clínica) |
| GET/POST | /api/historias/ | Historias clínicas |
| GET/POST | /api/servicios/ | Catálogo servicios |
| GET/POST | /api/facturas/ | Facturas |
| POST | /api/facturas/{id}/pagar/ | Pagar factura |
| GET | /api/facturas/{id}/pdf/ | Descargar factura PDF |
| GET | /api/recetas/{id}/pdf/ | Descargar receta PDF |

## Roles de Usuario

- **PROPIETARIO**: Dueño del canino - agenda citas, compra servicios, consulta historia
- **VETERINARIO**: Registra historias clínicas, diagnósticos, recetas
- **AUXILIAR**: Gestiona citas, asiste en procedimientos
- **PELUQUERO**: Realiza servicios de estética canina
- **ADMIN**: Gestiona usuarios, catálogos, reportes

## Estructura del Proyecto

```
VetAppPro/
├── backend/
│   ├── vetapp/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── core/
│   │   ├── models.py      # Modelos del MER
│   │   ├── views.py       # Vistas API
│   │   ├── serializers.py
│   │   └── admin.py
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api.ts         # Configuración API + JWT
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## Funcionalidades

- Gestión de usuarios con roles (Propietario, Veterinario, Auxiliar, Peluquero, Admin)
- Registro de caninos con foto
- Agenda de citas por fecha y hora
- Historias clínicas con observaciones y recomendaciones
- Recetas médicas con generación de PDF
- Facturación automática
- Reportes en PDF (facturas y recetas)