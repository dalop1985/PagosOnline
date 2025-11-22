import logging
import traceback
from django.utils.deprecation import MiddlewareMixin
from django.http import JsonResponse
from django.core.exceptions import (
    SuspiciousOperation,
    PermissionDenied,
    RequestDataTooBig
)
from django.db.utils import OperationalError, DatabaseError
from django.utils import timezone
from django.apps import apps
from django.urls import resolve
from django.contrib.auth import get_user

logger = logging.getLogger(__name__)


class ErrorHandlerMiddleware(MiddlewareMixin):
    """
    Middleware para capturar y registrar errores globales
    y manejar redirecciones de autenticación
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Verificar si es una solicitud API
        is_api_request = request.path.startswith('/api/')

        response = self.get_response(request)

        # Si es una solicitud API y hay redirección a login, devolver error JSON
        if is_api_request and response.status_code == 302 and '/login' in response.get('Location', ''):
            return JsonResponse({
                'error': 'Sesión expirada',
                'mensaje': 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.',
                'codigo_referencia': f"SESS-{timezone.now().strftime('%Y%m%d%H%M%S')}"
            }, status=401)

        return response

    def process_exception(self, request, exception):
        """
        Procesa excepciones no manejadas
        """
        try:
            # Determinar el tipo de excepción y nivel de log
            nivel = 'ERROR'
            if isinstance(exception, (OperationalError, DatabaseError)):
                nivel = 'CRITICAL'
            elif isinstance(exception, (SuspiciousOperation, PermissionDenied)):
                nivel = 'WARNING'
            elif isinstance(exception, RequestDataTooBig):
                nivel = 'WARNING'

            # Obtener el modelo LogError dinámicamente
            try:
                LogError = apps.get_model('logs', 'LogError')
            except Exception as e:
                logger.critical(f"Error al obtener modelo LogError para registrar error: {str(e)}")
                return None

            # Registrar el error en la bitácora
            try:
                log_entry = LogError.objects.create(
                    timestamp=timezone.now(),
                    nivel=nivel,
                    modulo=f"{request.resolver_match.view_name if request.resolver_match else 'unknown'}.{type(exception).__name__}",
                    codigo_error=getattr(exception, 'status_code', 500),
                    mensaje=f"Excepción no manejada: {type(exception).__name__}",
                    detalle=traceback.format_exc(),
                    url=request.path if hasattr(request, 'path') else None,
                    metodo_http=request.method if hasattr(request, 'method') else None,
                    direccion_ip=self.get_client_ip(request),
                    usuario=request.user if request.user.is_authenticated else None,
                    visto_admin=False,
                    resuelto=False,
                    contexto={
                        'user_id': request.user.id if request.user.is_authenticated else None,
                        'session_key': request.session.session_key if hasattr(request, 'session') else None,
                        'user_agent': request.META.get('HTTP_USER_AGENT', ''),
                        'referer': request.META.get('HTTP_REFERER', ''),
                    }
                )
            except Exception as e:
                logger.critical(f"Error al registrar error en base de datos: {str(e)}")

            # Si es una petición AJAX o API, devolver respuesta JSON
            if request.headers.get('x-requested-with') == 'XMLHttpRequest' or request.path.startswith('/api/'):
                # Verificar si es error de autenticación
                if isinstance(exception, PermissionDenied) or 'Authentication credentials were not provided' in str(
                        exception):
                    return JsonResponse({
                        'error': 'No autorizado',
                        'mensaje': 'Tu sesión ha expirado o no tienes permisos para acceder a este recurso.',
                        'codigo_referencia': f"AUTH-{timezone.now().strftime('%Y%m%d%H%M%S')}"
                    }, status=401)

                return JsonResponse({
                    'error': 'Error interno del servidor',
                    'mensaje': 'Ha ocurrido un error inesperado. Nuestro equipo ha sido notificado.',
                    'codigo_referencia': f"ERR-{timezone.now().strftime('%Y%m%d%H%M%S')}"
                }, status=500)

            # Para peticiones normales, dejar que Django maneje el error
            return None

        except Exception as e:
            logger.critical(f"Error en ErrorHandlerMiddleware: {str(e)}")
            return None

    def get_client_ip(self, request):
        """Obtiene la IP del cliente desde la solicitud"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0].strip()
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class SessionValidationMiddleware(MiddlewareMixin):
    """
    Middleware para validar sesiones activas
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Solo validar sesiones para rutas protegidas
        if (request.path.startswith('/api/') and
                not request.path.startswith('/api/auth/') and
                not request.path.startswith('/api/logs/')):

            # Verificar si el usuario está autenticado
            if not request.user.is_authenticated:
                # Si es una solicitud API, devolver error 401
                if request.path.startswith('/api/'):
                    return JsonResponse({
                        'error': 'Sesión expirada',
                        'mensaje': 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.'
                    }, status=401)

        response = self.get_response(request)
        return response