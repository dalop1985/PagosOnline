from django.contrib.sessions.models import Session
from django.utils import timezone
from django.http import JsonResponse
from django.urls import resolve


class SessionCleanupMiddleware:
    """
    Middleware para limpiar sesiones expiradas
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Limpia sesiones expiradas cada 1000 peticiones
        if not hasattr(SessionCleanupMiddleware, 'counter'):
            SessionCleanupMiddleware.counter = 0
        SessionCleanupMiddleware.counter += 1

        if SessionCleanupMiddleware.counter % 1000 == 0:
            try:
                Session.objects.filter(expire_date__lt=timezone.now()).delete()
            except Exception as e:
                # Si falla la limpieza, no interrumpir la petición
                pass

        response = self.get_response(request)
        return response


class SessionValidationMiddleware:
    """
    Middleware para validar sesiones activas
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Solo validar sesiones para rutas API protegidas
        if (request.path.startswith('/api/') and
                not request.path.startswith('/api/auth/') and
                not request.path.startswith('/api/logs/')):

            # Verificar si es una solicitud que requiere autenticación
            try:
                # Obtener la vista que va a manejar la solicitud
                resolver_match = resolve(request.path_info)
                view_func = resolver_match.func

                # Verificar si la vista requiere autenticación
                # (esto es una verificación básica, se puede mejorar con decoradores)
                view_module = getattr(view_func, '__module__', '')

                # Si es una vista de DRF con autenticación requerida
                if hasattr(view_func, 'cls') and hasattr(view_func.cls, 'permission_classes'):
                    from rest_framework.permissions import IsAuthenticated
                    if IsAuthenticated in view_func.cls.permission_classes:
                        if not request.user.is_authenticated:
                            if request.path.startswith('/api/'):
                                return JsonResponse({
                                    'error': 'Sesión expirada',
                                    'mensaje': 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.'
                                }, status=401)

            except Exception:
                # Si no se puede resolver la vista, continuar normalmente
                pass

        response = self.get_response(request)
        return response