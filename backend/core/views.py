"""VetApp Pro - Vistas API"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count
from django.utils import timezone
from datetime import timedelta
from .models import User, Canino, Servicio, Cita, HistoriaClinica, Adjunto, Vacuna, Factura, Pago, Receta
from .serializers import (
    UserSerializer, UserCreateSerializer, CaninoSerializer, ServicioSerializer,
    CitaSerializer, HistoriaClinicaSerializer, AdjuntoSerializer, VacunaSerializer,
    FacturaSerializer, PagoSerializer, RecetaSerializer, LoginSerializer
)


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj == request.user or request.user.rol in ['VETERINARIO', 'ADMIN']


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action in ['create', 'register']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def register(self, request):
        serializer = UserCreateSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def stats(self, request):
        user = request.user
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)

        stats = {
            'total_caninos': Canino.objects.filter(propietario=user).count() if user.rol == 'PROPIETARIO' else Canino.objects.count(),
            'total_citas': Cita.objects.filter(canino__propietario=user).count() if user.rol == 'PROPIETARIO' else Cita.objects.count(),
            'citas_hoy': Cita.objects.filter(fecha=today).count(),
            'citas_semana': Cita.objects.filter(fecha__gte=week_ago, fecha__lte=today).count(),
            'facturas_pendientes': Factura.objects.filter(estado='PENDIENTE').count(),
            'facturas_pagadas': Factura.objects.filter(estado='PAGADA').count(),
            'atenciones_semana': HistoriaClinica.objects.filter(fecha__gte=week_ago).count() if user.rol in ['VETERINARIO', 'ADMIN'] else 0,
        }
        return Response(stats)


class CaninoViewSet(viewsets.ModelViewSet):
    queryset = Canino.objects.all()
    serializer_class = CaninoSerializer

    def get_queryset(self):
        user = self.request.user
        rol = getattr(user, 'rol', None)
        if rol == 'PROPIETARIO':
            return Canino.objects.filter(propietario=user)
        return Canino.objects.all()

    def perform_create(self, serializer):
        serializer.save(propietario=self.request.user)

    @action(detail=False, methods=['get'])
    def buscar(self, request):
        q = request.query_params.get('q', '')
        caninos = Canino.objects.filter(
            Q(nombre__icontains=q) | Q(chip__icontains=q)
        )[:20]
        serializer = CaninoSerializer(caninos, many=True)
        return Response(serializer.data)


class ServicioViewSet(viewsets.ModelViewSet):
    queryset = Servicio.objects.filter(activo=True)
    serializer_class = ServicioSerializer
    permission_classes = [permissions.AllowAny]


class CitaViewSet(viewsets.ModelViewSet):
    queryset = Cita.objects.all()
    serializer_class = CitaSerializer

    def get_queryset(self):
        user = self.request.user
        rol = getattr(user, 'rol', None)
        if rol == 'PROPIETARIO':
            return Cita.objects.filter(canino__propietario=user)
        return Cita.objects.all()

    def perform_create(self, serializer):
        cita = serializer.save()
        if not hasattr(cita, 'factura'):
            Factura.objects.create(cita=cita, monto=cita.servicio.precio)

    @action(detail=True, methods=['post'])
    def confirmar(self, request, pk=None):
        cita = self.get_object()
        cita.estado = 'CONFIRMADA'
        cita.save()
        return Response({'status': 'Cita confirmada'})

    @action(detail=True, methods=['post'])
    def cancelar(self, request, pk=None):
        cita = self.get_object()
        cita.estado = 'CANCELADA'
        cita.save()
        return Response({'status': 'Cita cancelada'})

    @action(detail=True, methods=['post'])
    def completar(self, request, pk=None):
        cita = self.get_object()
        if cita.estado == 'CANCELADA':
            return Response({'error': 'No se puede completar una cita cancelada'}, status=400)

        if hasattr(cita, 'factura'):
            return Response({'error': 'Esta cita ya tiene factura'}, status=400)

        profesional = request.data.get('profesional') or request.user.id

        historia = HistoriaClinica.objects.create(
            canino=cita.canino,
            veterinario=request.user,
            cita=cita,
            motivo=request.data.get('motivo', f'Servicio: {cita.servicio.nombre}'),
            diagnostico=request.data.get('diagnostico', ''),
            tratamiento=request.data.get('tratamiento', ''),
            observaciones=request.data.get('observaciones', ''),
            recomendaciones=request.data.get('recomendaciones', '')
        )

        recetas_data = request.data.get('recetas', [])
        recetas_creadas = []
        for rec in recetas_data:
            if rec.get('medicamentos'):
                receta = Receta.objects.create(
                    historia=historia,
                    medicamentos=rec.get('medicamentos', ''),
                    dosis=rec.get('dosis', ''),
                    frecuencia=rec.get('frecuencia', ''),
                    duracion=rec.get('duracion', ''),
                    instrucciones=rec.get('instrucciones', '')
                )
                recetas_creadas.append({'id': receta.id, 'medicamentos': receta.medicamentos})

        factura = Factura.objects.create(
            cita=cita,
            monto=cita.servicio.precio
        )

        cita.estado = 'CONFIRMADA'
        cita.profesional = request.user
        cita.notas = request.data.get('observaciones', cita.notas)
        cita.save()

        return Response({
            'status': 'Cita completada',
            'historia_id': historia.id,
            'factura_id': factura.id,
            'recetas': recetas_creadas,
            'monto': str(factura.monto)
        })

    @action(detail=False, methods=['get'])
    def disponibles(self, request):
        from datetime import datetime
        fecha = request.query_params.get('fecha')
        servicio_id = request.query_params.get('servicio')
        if not fecha or not servicio_id:
            return Response({'error': 'Fecha y servicio requeridos'}, status=status.HTTP_400_BAD_REQUEST)

        fecha_date = datetime.strptime(fecha, '%Y-%m-%d').date()
        dia_semana = fecha_date.weekday()

        if dia_semana == 6:
            return Response(['No hay atención los domingos'])

        horas = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
                '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']

        citas_usadas = Cita.objects.filter(fecha=fecha_date, servicio_id=servicio_id).values_list('hora', flat=True)
        horas_usadas_set = set(str(h) for h in citas_usadas)
        disponibles = [h for h in horas if h not in horas_usadas_set]

        return Response(disponibles)


class HistoriaClinicaViewSet(viewsets.ModelViewSet):
    queryset = HistoriaClinica.objects.all()
    serializer_class = HistoriaClinicaSerializer

    def get_queryset(self):
        user = self.request.user
        rol = getattr(user, 'rol', None)
        if rol in ['PROPIETARIO']:
            return HistoriaClinica.objects.filter(canino__propietario=user)
        return HistoriaClinica.objects.all()


class AdjuntoViewSet(viewsets.ModelViewSet):
    queryset = Adjunto.objects.all()
    serializer_class = AdjuntoSerializer


class VacunaViewSet(viewsets.ModelViewSet):
    queryset = Vacuna.objects.all()
    serializer_class = VacunaSerializer

    def get_queryset(self):
        user = self.request.user
        rol = getattr(user, 'rol', None)
        if rol == 'PROPIETARIO':
            return Vacuna.objects.filter(canino__propietario=user)
        return Vacuna.objects.all()


class FacturaViewSet(viewsets.ModelViewSet):
    queryset = Factura.objects.all()
    serializer_class = FacturaSerializer

    def get_queryset(self):
        user = self.request.user
        rol = getattr(user, 'rol', None)
        if rol == 'PROPIETARIO':
            return Factura.objects.filter(cita__canino__propietario=user)
        return Factura.objects.all()

    @action(detail=True, methods=['post'])
    def pagar(self, request, pk=None):
        factura = self.get_object()
        metodo = request.data.get('metodo')
        monto = request.data.get('monto', factura.monto)

        Pago.objects.create(factura=factura, monto=monto, metodo=metodo)
        factura.estado = 'PAGADA'
        factura.save()

        return Response({'status': 'Pago registrado'})

    @action(detail=True, methods=['get'])
    def pdf(self, request, pk=None):
        from django.http import HttpResponse
        from io import BytesIO
        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.lib import colors
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
            from reportlab.lib.units import inch
        except ImportError:
            return Response({'error': 'Instale reportlab: pip install reportlab'}, status=500)

        factura = self.get_object()
        cita = factura.cita
        canino = cita.canino
        propietario = canino.propietario

        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
        elements = []
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=20, spaceAfter=10, alignment=1)
        subtitle_style = ParagraphStyle('Subtitle', parent=styles['Normal'], fontSize=12, spaceAfter=20, alignment=1, textColor=colors.gray)
        elements.append(Paragraph("VETAPP PRO", title_style))
        elements.append(Paragraph("Veterinaria para Mascotas", subtitle_style))
        elements.append(HRFlowable(width="100%", thickness=2, color=colors.darkblue, spaceAfter=20))

        elements.append(Paragraph("<b>FACTURA</b>", ParagraphStyle('FacturaTitle', parent=styles['Heading2'], alignment=1, spaceAfter=20)))

        info_data = [
            [f'N° Factura: {factura.id:06d}', f'Fecha: {factura.fecha_emitida.strftime("%d/%m/%Y %H:%M")}'],
            [f'Estado: {factura.estado}', ''],
        ]
        t = Table(info_data, colWidths=[3*inch, 3*inch])
        t.setStyle(TableStyle([
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f0f4f8')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))

        elements.append(Paragraph("<b>INFORMACIÓN DEL CLIENTE</b>", styles['Heading3']))
        client_data = [
            ['Propietario:', propietario.get_full_name() or propietario.username],
            ['Email:', propietario.email or '-'],
            ['Teléfono:', propietario.telefono or '-'],
        ]
        t2 = Table(client_data, colWidths=[1.5*inch, 4.5*inch])
        t2.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        elements.append(t2)
        elements.append(Spacer(1, 15))

        elements.append(Paragraph("<b>INFORMACIÓN DEL PACIENTE</b>", styles['Heading3']))
        patient_data = [
            ['Paciente:', canino.nombre],
            ['Raza:', canino.raza],
            ['Edad:', f'{canino.edad} años'],
            ['Chip:', canino.chip or 'N/A'],
        ]
        t3 = Table(patient_data, colWidths=[1.5*inch, 4.5*inch])
        t3.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        elements.append(t3)
        elements.append(Spacer(1, 20))

        elements.append(Paragraph("<b>DETALLE DEL SERVICIO</b>", styles['Heading3']))
        detail_data = [
            ['Servicio:', cita.servicio.nombre],
            ['Fecha:', cita.fecha.strftime('%d/%m/%Y')],
            ['Hora:', cita.hora.strftime('%H:%M')],
            ['Profesional:', cita.profesional.get_full_name() if cita.profesional else '-'],
        ]
        t4 = Table(detail_data, colWidths=[1.5*inch, 4.5*inch])
        t4.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        elements.append(t4)
        elements.append(Spacer(1, 25))

        total_data = [
            ['', '', 'SUBTOTAL:', f'$ {factura.monto:,.2f}'],
            ['', '', 'TOTAL:', f'$ {factura.monto:,.2f}'],
        ]
        t5 = Table(total_data, colWidths=[3*inch, 1*inch, 1*inch, 1.5*inch])
        t5.setStyle(TableStyle([
            ('FONTNAME', (2, 0), (-1, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (2, 0), (-1, -1), 12),
            ('ALIGN', (2, 0), (-1, -1), 'RIGHT'),
            ('LINEABOVE', (2, 1), (-1, 1), 1, colors.black),
            ('BACKGROUND', (2, 1), (-1, 1), colors.HexColor('#e2e8f0')),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        elements.append(t5)
        elements.append(Spacer(1, 30))

        elements.append(Paragraph(f"<b>Estado de pago: {factura.estado}</b>", ParagraphStyle(
            'Estado', parent=styles['Normal'], fontSize=12,
            textColor=colors.green if factura.estado == 'PAGADA' else colors.red
        )))

        elements.append(Spacer(1, 30))
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.gray, spaceBefore=10, spaceAfter=10))
        elements.append(Paragraph("Gracias por confiar en VetApp Pro", ParagraphStyle('Footer', parent=styles['Normal'], alignment=1, textColor=colors.gray)))

        doc.build(elements)
        buffer.seek(0)

        response = HttpResponse(buffer.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="factura_{factura.id:06d}.pdf"'
        return response


class PagoViewSet(viewsets.ModelViewSet):
    queryset = Pago.objects.all()
    serializer_class = PagoSerializer

    def get_queryset(self):
        user = self.request.user
        rol = getattr(user, 'rol', None)
        if rol == 'PROPIETARIO':
            return Pago.objects.filter(factura__cita__canino__propietario=user)
        return Pago.objects.all()


class RecetaViewSet(viewsets.ModelViewSet):
    queryset = Receta.objects.all()
    serializer_class = RecetaSerializer

    @action(detail=True, methods=['get'])
    def pdf(self, request, pk=None):
        from django.http import HttpResponse
        from io import BytesIO
        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.lib import colors
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
            from reportlab.lib.units import inch
        except ImportError:
            return Response({'error': 'reportlab no instalado. Ejecute: pip install reportlab'}, status=500)

        receta = self.get_object()
        historia = receta.historia

        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
        elements = []
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=18, spaceAfter=20, alignment=1)
        elements.append(Paragraph("VETAPP PRO - RECETA MÉDICA", title_style))
        elements.append(Spacer(1, 12))

        info_data = [
            ['Fecha:', str(receta.fecha.date())],
            ['Paciente:', historia.canino.nombre],
            ['Raza:', historia.canino.raza],
            ['Propietario:', historia.canino.propietario.get_full_name()],
            ['Veterinario:', historia.veterinario.get_full_name()],
        ]
        t = Table(info_data, colWidths=[1.5*inch, 4*inch])
        t.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))

        elements.append(Paragraph("<b>MEDICAMENTOS</b>", styles['Heading2']))
        elements.append(Paragraph(f"<b>Medicamento:</b> {receta.medicamentos}", styles['Normal']))
        elements.append(Paragraph(f"<b>Dosis:</b> {receta.dosis}", styles['Normal']))
        elements.append(Paragraph(f"<b>Frecuencia:</b> {receta.frecuencia}", styles['Normal']))
        elements.append(Paragraph(f"<b>Duración:</b> {receta.duracion}", styles['Normal']))
        if receta.instrucciones:
            elements.append(Spacer(1, 10))
            elements.append(Paragraph("<b>Instrucciones:</b>", styles['Normal']))
            elements.append(Paragraph(receta.instrucciones, styles['Normal']))

        doc.build(elements)
        buffer.seek(0)

        response = HttpResponse(buffer.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="receta_{receta.id}.pdf"'
        return response