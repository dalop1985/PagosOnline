from django.apps import AppConfig


class BienvenidaConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'bienvenida'

    def ready(self):
        import bienvenida.signals  # Importar señales si existen