from django.db import connections
from django.db.utils import OperationalError
import logging

logger = logging.getLogger(__name__)


def verificar_conexion_base_datos():
    """
    Verifica si hay conexión a la base de datos
    """
    try:
        db_conn = connections['default']
        c = db_conn.cursor()
        return True
    except OperationalError:
        return False


def log_error_usuario(usuario, mensaje, nivel='ERROR', contexto=None):
    """
    Registra un error relacionado con un usuario específico
    """
    from .models import LogError
    from django.utils import timezone

    try:
        LogError.objects.create(
            timestamp=timezone.now(),
            nivel=nivel,
            modulo='user_interaction',
            mensaje=mensaje,
            detalle='',
            url='',
            metodo_http='SYSTEM',
            usuario=usuario,
            visto_admin=False,
            resuelto=False,
            contexto=contexto or {}
        )
    except Exception as e:
        logger.error(f"Error al registrar log de usuario: {str(e)}")


def limpiar_logs_antiguos(dias=30):
    """
    Limpia logs anteriores a X días
    """
    from .models import LogError
    from django.utils import timezone
    from datetime import timedelta

    hace_x_dias = timezone.now() - timedelta(days=dias)
    eliminados, _ = LogError.objects.filter(timestamp__lt=hace_x_dias).delete()
    return eliminados


def obtener_estadisticas_errores():
    """
    Obtiene estadísticas de errores para el panel de administración
    """
    from .models import LogError
    from django.db.models import Count, Q
    from django.utils import timezone
    from datetime import timedelta
    import logging
    from django.db import DatabaseError

    logger = logging.getLogger(__name__)

    try:
        ahora = timezone.now()
        hace_24h = ahora - timedelta(hours=24)
        hace_7d = ahora - timedelta(days=7)

        return {
            'total_errores': LogError.objects.count(),
            'errores_24h': LogError.objects.filter(timestamp__gte=hace_24h).count(),
            'errores_7d': LogError.objects.filter(timestamp__gte=hace_7d).count(),
            'errores_no_vistos': LogError.objects.filter(visto_admin=False).count(),
            'errores_no_resueltos': LogError.objects.filter(resuelto=False).count(),
            'distribucion_niveles': dict(
                LogError.objects.values('nivel').annotate(
                    total=Count('id')
                ).order_by('nivel').values_list('nivel', 'total')
            ),
            'modulos_mas_errores': list(
                LogError.objects.values('modulo').annotate(
                    total=Count('id')
                ).order_by('-total')[:10]
            )
        }
    except Exception as e:
        logger.error(f"Error al obtener estadísticas de errores: {str(e)}")
        return {
            'total_errores': 0,
            'errores_24h': 0,
            'errores_7d': 0,
            'errores_no_vistos': 0,
            'errores_no_resueltos': 0,
            'distribucion_niveles': {},
            'modulos_mas_errores': []
        }