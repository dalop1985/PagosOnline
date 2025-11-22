from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from django.db.models import Q
from .models import DepartamentoContacto, MensajeContacto
from adeudos.models import AdeudoPredial, AdeudoMensualBasura, LicenciaFuncionamiento
from historialPagos.models import Pago


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def enviar_mensaje_contacto(request):
    """
    Envía un mensaje de contacto
    """
    try:
        data = request.data

        # Validar campos requeridos
        campos_requeridos = ['nombre', 'email', 'asunto', 'mensaje']
        for campo in campos_requeridos:
            if not data.get(campo):
                return Response(
                    {'error': f'El campo {campo} es requerido'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Validar tipo de mensaje
        tipo = data.get('tipo', 'consulta')
        tipos_validos = ['consulta', 'queja', 'sugerencia', 'reclamo', 'otro']
        if tipo not in tipos_validos:
            tipo = 'consulta'

        # Obtener departamento si se especifica
        departamento = None
        if data.get('departamento_id'):
            try:
                departamento = DepartamentoContacto.objects.get(
                    id=data['departamento_id'],
                    activo=True
                )
            except DepartamentoContacto.DoesNotExist:
                return Response(
                    {'error': 'Departamento no encontrado'},
                    status=status.HTTP_404_NOT_FOUND
                )

        # Crear mensaje
        mensaje = MensajeContacto.objects.create(
            nombre=data['nombre'],
            email=data['email'],
            telefono=data.get('telefono', ''),
            tipo=tipo,
            asunto=data['asunto'],
            mensaje=data['mensaje'],
            departamento=departamento,
            ip_origen=request.META.get('REMOTE_ADDR', ''),
            user_agent=request.META.get('HTTP_USER_AGENT', '')
        )

        return Response({
            'message': 'Mensaje enviado correctamente',
            'mensaje_id': mensaje.id
        })
    except Exception as e:
        return Response(
            {'error': f'Error al enviar mensaje: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_configuracion_contacto(request):
    """
    Obtiene la configuración de contacto del municipio
    """
    try:
        departamentos = DepartamentoContacto.objects.filter(activo=True)

        resultado = {
            'departamentos': [],
            'total_departamentos': departamentos.count()
        }

        for depto in departamentos:
            resultado['departamentos'].append({
                'id': depto.id,
                'nombre': depto.nombre,
                'descripcion': depto.descripcion,
                'email': depto.email,
                'telefono': depto.telefono,
                'extension': depto.extension,
                'horario_atencion': depto.horario_atencion
            })

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener configuración de contacto: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_departamentos_contacto(request):
    """
    Obtiene solo los departamentos de contacto activos
    """
    try:
        departamentos = DepartamentoContacto.objects.filter(activo=True).order_by('nombre')

        resultado = []
        for depto in departamentos:
            resultado.append({
                'id': depto.id,
                'nombre': depto.nombre,
                'descripcion': depto.descripcion,
                'email': depto.email,
                'telefono': depto.telefono,
                'extension': depto.extension,
                'horario_atencion': depto.horario_atencion
            })

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener departamentos: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def listar_mensajes_contacto(request):
    """
    Lista mensajes de contacto (solo para administradores)
    """
    try:
        # Filtrar por estado si se especifica
        estado = request.GET.get('estado')
        tipo = request.GET.get('tipo')
        prioridad = request.GET.get('prioridad')

        mensajes = MensajeContacto.objects.all().order_by('-fecha_envio')

        if estado:
            mensajes = mensajes.filter(estado=estado)
        if tipo:
            mensajes = mensajes.filter(tipo=tipo)
        if prioridad:
            mensajes = mensajes.filter(prioridad=prioridad)

        # Paginación
        page = int(request.GET.get('page', 1))
        page_size = min(int(request.GET.get('page_size', 10)), 100)  # Máximo 100 por página
        start = (page - 1) * page_size
        end = start + page_size

        total = mensajes.count()
        mensajes_pagina = mensajes[start:end]

        resultado = []
        for mensaje in mensajes_pagina:
            resultado.append({
                'id': mensaje.id,
                'nombre': mensaje.nombre,
                'email': mensaje.email,
                'telefono': mensaje.telefono,
                'tipo': mensaje.tipo,
                'asunto': mensaje.asunto,
                'mensaje': mensaje.mensaje,
                'estado': mensaje.estado,
                'prioridad': mensaje.prioridad,
                'fecha_envio': mensaje.fecha_envio.isoformat(),
                'fecha_respuesta': mensaje.fecha_respuesta.isoformat() if mensaje.fecha_respuesta else None,
                'leido': mensaje.leido,
                'departamento': {
                    'id': mensaje.departamento.id,
                    'nombre': mensaje.departamento.nombre
                } if mensaje.departamento else None
            })

        return Response({
            'mensajes': resultado,
            'total': total,
            'pagina': page,
            'pagina_tamano': page_size,
            'total_paginas': (total + page_size - 1) // page_size
        })
    except Exception as e:
        return Response(
            {'error': f'Error al listar mensajes: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def detalle_mensaje_contacto(request, mensaje_id):
    """
    Obtiene detalles de un mensaje específico (solo para administradores)
    """
    try:
        mensaje = MensajeContacto.objects.get(id=mensaje_id)

        # Marcar como leído
        if not mensaje.leido:
            mensaje.leido = True
            mensaje.save()

        return Response({
            'id': mensaje.id,
            'nombre': mensaje.nombre,
            'email': mensaje.email,
            'telefono': mensaje.telefono,
            'tipo': mensaje.tipo,
            'asunto': mensaje.asunto,
            'mensaje': mensaje.mensaje,
            'estado': mensaje.estado,
            'prioridad': mensaje.prioridad,
            'fecha_envio': mensaje.fecha_envio.isoformat(),
            'fecha_respuesta': mensaje.fecha_respuesta.isoformat() if mensaje.fecha_respuesta else None,
            'respuesta': mensaje.respuesta,
            'respondido_por': mensaje.respondido_por,
            'ip_origen': mensaje.ip_origen,
            'user_agent': mensaje.user_agent,
            'leido': mensaje.leido,
            'departamento': {
                'id': mensaje.departamento.id,
                'nombre': mensaje.departamento.nombre,
                'email': mensaje.departamento.email,
                'telefono': mensaje.departamento.telefono
            } if mensaje.departamento else None
        })
    except MensajeContacto.DoesNotExist:
        return Response(
            {'error': 'Mensaje no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Error al obtener mensaje: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def responder_mensaje_contacto(request, mensaje_id):
    """
    Responde a un mensaje de contacto (solo para administradores)
    """
    try:
        mensaje = MensajeContacto.objects.get(id=mensaje_id)

        respuesta = request.data.get('respuesta')
        if not respuesta:
            return Response(
                {'error': 'La respuesta es requerida'},
                status=status.HTTP_400_BAD_REQUEST
            )

        mensaje.marcar_como_respondido(
            respuesta_texto=respuesta,
            respondido_por_nombre=request.user.email
        )

        return Response({
            'message': 'Mensaje respondido correctamente',
            'mensaje_id': mensaje.id
        })
    except MensajeContacto.DoesNotExist:
        return Response(
            {'error': 'Mensaje no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Error al responder mensaje: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_notificaciones_usuario(request):
    try:
        user = request.user
        ahora = timezone.now()

        notificaciones = []

        try:
            predial_count = AdeudoPredial.objects.filter(contribuyente=user, estatus='activo').count()
        except Exception:
            predial_count = 0

        try:
            claves = list(AdeudoPredial.objects.filter(contribuyente=user).values_list('clave_catastral', flat=True))
        except Exception:
            claves = []

        try:
            basura_count = AdeudoMensualBasura.objects.filter(clave_catastral__in=claves, estatus='activo').count()
        except Exception:
            basura_count = 0

        try:
            lic_vencidas = LicenciaFuncionamiento.objects.filter(contribuyente=user, estatus='vencida').count()
        except Exception:
            lic_vencidas = 0

        if predial_count > 0:
            notificaciones.append({
                'id': f'predial-{user.id}-{int(ahora.timestamp())}',
                'tipo': 'recordatorio',
                'titulo': 'Adeudos de Impuesto Predial',
                'mensaje': 'Tienes adeudos activos de impuesto predial. Revisa tus pendientes.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        if basura_count > 0:
            notificaciones.append({
                'id': f'basura-{user.id}-{int(ahora.timestamp())}',
                'tipo': 'recordatorio',
                'titulo': 'Servicio de Basura pendiente',
                'mensaje': 'Existen periodos de servicio de basura pendientes de pago.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        if lic_vencidas > 0:
            notificaciones.append({
                'id': f'lic-{user.id}-{int(ahora.timestamp())}',
                'tipo': 'warning',
                'titulo': 'Licencias vencidas',
                'mensaje': 'Tienes licencias de funcionamiento vencidas. Considera renovarlas.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        try:
            ultimo_pago = Pago.objects.filter(user=user).order_by('-fecha_pago').first()
        except Exception:
            ultimo_pago = None

        if ultimo_pago:
            notificaciones.append({
                'id': f'pago-{ultimo_pago.id}',
                'tipo': 'pago',
                'titulo': 'Confirmación de pago registrada',
                'mensaje': f'Se registró un pago con folio {ultimo_pago.folio}.',
                'fecha': ultimo_pago.fecha_pago.isoformat(),
                'leida': False
            })

        return Response({'notificaciones': notificaciones})
    except Exception as e:
        return Response({'notificaciones': []})