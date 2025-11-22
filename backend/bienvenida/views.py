from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from django.db.models import Q
from .models import TramiteMunicipio, EstadisticaMunicipio, BannerBienvenida


@api_view(['GET'])
@permission_classes([AllowAny])
def obtener_tramites_estadisticas(request):
    """
    Obtiene los trámites y estadísticas para la página de bienvenida
    """
    try:
        # Obtener trámites activos
        tramites = TramiteMunicipio.objects.filter(activo=True).order_by('orden')

        # Agrupar trámites por categoría
        tramites_por_categoria = {}
        for tramite in tramites:
            if tramite.categoria not in tramites_por_categoria:
                tramites_por_categoria[tramite.categoria] = {
                    'categoria': tramite.categoria,
                    'descripcion': dict(TramiteMunicipio.CATEGORIAS).get(tramite.categoria, ''),
                    'servicios': []
                }
            tramites_por_categoria[tramite.categoria]['servicios'].append({
                'nombre': tramite.nombre,
                'descripcion': tramite.descripcion,
                'icono': tramite.icono,
                'url_tramite': tramite.url_tramite
            })

        # Obtener estadísticas activas
        estadisticas = EstadisticaMunicipio.objects.all().order_by('-numero')

        # Formatear resultados
        resultado = {
            'tramites': list(tramites_por_categoria.values()),
            'estadisticas': [
                {
                    'etiqueta': est.etiqueta,
                    'numero': est.numero,
                    'descripcion': est.descripcion,
                    'icono': est.icono
                } for est in estadisticas
            ]
        }

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener trámites y estadísticas: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def obtener_configuracion_municipio(request):
    """
    Obtiene la configuración general del municipio
    """
    try:
        # Aquí podrías obtener la configuración desde el modelo ConfiguracionMunicipio
        # Pero por ahora retornamos valores por defecto
        return Response({
            'nombre_municipio': 'Municipio de San Pedro',
            'iniciales_municipio': 'SP',
            'correo_contacto': 'contacto@ayuntamiento.gob.mx',
            'telefono_contacto': '(000) 000-0000',
            'direccion_palacio': 'Palacio Municipal, Calle Principal #000'
        })
    except Exception as e:
        return Response(
            {'error': f'Error al obtener configuración del municipio: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def obtener_noticias_destacadas(request):
    """
    Obtiene las noticias o anuncios destacados
    """
    try:
        # En un sistema real, esto vendría de Anuncio
        # Por ahora retornamos datos de ejemplo
        return Response([
            {
                'id': 1,
                'titulo': 'Nuevo sistema de pagos en línea',
                'descripcion': 'Ahora puedes pagar tus impuestos desde cualquier dispositivo.',
                'fecha': '2025-01-15T10:00:00Z',
                'tipo': 'novedades'
            },
            {
                'id': 2,
                'titulo': 'Recordatorio de pago de predial',
                'descripcion': 'El plazo para pagar el impuesto predial termina el 31 de enero.',
                'fecha': '2025-01-10T09:00:00Z',
                'tipo': 'alertas'
            }
        ])
    except Exception as e:
        return Response(
            {'error': f'Error al obtener noticias destacadas: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def obtener_banners_activos(request):
    """
    Obtiene los banners activos para la página de bienvenida
    """
    try:
        now = timezone.now()
        banners = BannerBienvenida.objects.filter(
            activo=True,
            fecha_inicio__lte=now,
            fecha_fin__gte=now
        ).order_by('-prioridad')

        resultado = [
            {
                'id': banner.id,
                'titulo': banner.titulo,
                'subtitulo': banner.subtitulo,
                'descripcion': banner.descripcion,
                'imagen': banner.imagen.url if banner.imagen else None,
                'url_destino': banner.url_destino,
                'prioridad': banner.prioridad
            } for banner in banners
        ]

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener banners activos: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )