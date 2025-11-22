from django.apps import AppConfig


class HistorialpagosConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'historialPagos'

    def ready(self):
        import historialPagos.signals  # Importar señales si existen