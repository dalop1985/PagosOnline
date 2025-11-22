from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from .models import ConfiguracionMunicipio, ParametroSistema, ConfiguracionNotificaciones


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_configuracion_municipio(request):
    """
    Obtiene la configuración general del municipio
    """
    try:
        config = ConfiguracionMunicipio.objects.filter(activo=True).first()
        if not config:
            # Si no existe configuración activa, crear una por defecto
            config = ConfiguracionMunicipio.objects.create(
                nombre='Municipio de San Pedro',
                iniciales='SP',
                correo_contacto='contacto@ayuntamiento.gob.mx',
                telefono_contacto='(000) 000-0000',
                direccion_palacio='Palacio Municipal, Calle Principal #000'
            )

        return Response({
            'nombre_municipio': config.nombre,
            'iniciales_municipio': config.iniciales,
            'descripcion': config.descripcion,
            'correo_contacto': config.correo_contacto,
            'telefono_contacto': config.telefono_contacto,
            'direccion_palacio': config.direccion_palacio,
            'logo_url': config.logo_url,
            'favicon_url': config.favicon_url,
            'color_principal': config.color_principal,
            'color_secundario': config.color_secundario,
        })
    except Exception as e:
        return Response(
            {'error': f'Error al obtener configuración: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_parametros_sistema(request):
    """
    Obtiene los parámetros del sistema
    """
    try:
        parametros = ParametroSistema.objects.filter(activo=True)
        resultado = {}
        for param in parametros:
            resultado[param.clave] = param.get_valor()

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener parámetros: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_configuracion_notificaciones(request):
    """
    Obtiene la configuración de notificaciones
    """
    try:
        config = ConfiguracionNotificaciones.objects.filter(activo=True).first()
        if not config:
            # Si no existe configuración activa, crear una por defecto
            config = ConfiguracionNotificaciones.objects.create(
                email_remitente='noreply@ayuntamiento.gob.mx',
                nombre_remitente='Portal Ciudadano'
            )

        return Response({
            'habilitar_notificaciones_email': config.habilitar_notificaciones_email,
            'email_remitente': config.email_remitente,
            'nombre_remitente': config.nombre_remitente,
            'dias_antes_vencimiento': config.dias_antes_vencimiento,
            'enviar_recordatorios': config.enviar_recordatorios,
            'enviar_confirmacion_pago': config.enviar_confirmacion_pago,
            'enviar_factura_electronica': config.enviar_factura_electronica,
        })
    except Exception as e:
        return Response(
            {'error': f'Error al obtener configuración de notificaciones: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def actualizar_configuracion(request):
    """
    Actualiza la configuración del sistema (solo para administradores)
    """
    try:
        # Actualizar configuración del municipio
        if 'configuracion_municipio' in request.data:
            config_data = request.data['configuracion_municipio']
            config, created = ConfiguracionMunicipio.objects.get_or_create(
                activo=True,
                defaults={
                    'nombre': 'Municipio de San Pedro',
                    'iniciales': 'SP'
                }
            )

            for key, value in config_data.items():
                if hasattr(config, key):
                    setattr(config, key, value)
            config.save()

        # Actualizar parámetros del sistema
        if 'parametros_sistema' in request.data:
            parametros_data = request.data['parametros_sistema']
            for clave, valor in parametros_data.items():
                param, created = ParametroSistema.objects.get_or_create(
                    clave=clave,
                    defaults={
                        'valor': str(valor),
                        'tipo': 'texto',
                        'descripcion': f'Parámetro {clave}'
                    }
                )
                param.valor = str(valor)
                param.save()

        # Actualizar configuración de notificaciones
        if 'configuracion_notificaciones' in request.data:
            notif_data = request.data['configuracion_notificaciones']
            notif, created = ConfiguracionNotificaciones.objects.get_or_create(
                activo=True,
                defaults={
                    'email_remitente': 'noreply@ayuntamiento.gob.mx',
                    'nombre_remitente': 'Portal Ciudadano'
                }
            )

            for key, value in notif_data.items():
                if hasattr(notif, key):
                    setattr(notif, key, value)
            notif.save()

        return Response({'message': 'Configuración actualizada correctamente'})
    except Exception as e:
        return Response(
            {'error': f'Error al actualizar configuración: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )