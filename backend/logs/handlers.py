import logging
from django.apps import apps
from django.utils import timezone
from django.db import transaction
from django.core.exceptions import AppRegistryNotReady


class DatabaseLogHandler(logging.Handler):
    """
    Handler personalizado para guardar logs en la base de datos
    """

    def __init__(self):
        super().__init__()
        self._log_model = None

    def _get_log_model(self):
        """Obtiene el modelo LogError dinámicamente"""
        if self._log_model is None:
            try:
                self._log_model = apps.get_model('logs', 'LogError')
            except AppRegistryNotReady:
                # Si la app no está lista, intentar más tarde
                pass
        return self._log_model

    def emit(self, record):
        """
        Emite el registro de log a la base de datos
        """
        LogError = self._get_log_model()
        if LogError is None:
            # Si no se puede obtener el modelo, usar logging estándar
            print(f"Log DB Error: {record.getMessage()}")
            return

        try:
            # Extraer información del record
            modulo = getattr(record, 'module', '')
            mensaje = record.getMessage()
            detalle = getattr(record, 'exc_text', '') or getattr(record, 'stack_info', '')
            url = getattr(record, 'url', None)
            metodo_http = getattr(record, 'method', None)
            direccion_ip = getattr(record, 'ip_address', None)

            # Convertir nivel de log
            nivel = record.levelname
            if nivel not in ['DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL']:
                nivel = 'ERROR'

            # Crear registro de log
            with transaction.atomic():
                LogError.objects.create(
                    timestamp=timezone.now(),
                    nivel=nivel,
                    modulo=f"{record.name}.{modulo}",
                    codigo_error=getattr(record, 'status_code', 500),
                    mensaje=mensaje,
                    detalle=detalle,
                    url=url,
                    metodo_http=metodo_http,
                    direccion_ip=direccion_ip,
                    visto_admin=False,
                    resuelto=False,
                    contexto=getattr(record, 'context', {})
                )
        except Exception as e:
            # Si falla la inserción en DB, registrar en consola
            print(f"Error al insertar log en DB: {str(e)}")
            print(f"Mensaje original: {record.getMessage()}")