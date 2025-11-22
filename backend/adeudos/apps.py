from django.apps import AppConfig


class AdeudosConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'adeudos'

    def ready(self):
        import adeudos.signals  # Importar señales si existen