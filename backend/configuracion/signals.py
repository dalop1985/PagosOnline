from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import ConfiguracionMunicipio, ConfiguracionNotificaciones


@receiver(post_save, sender=ConfiguracionMunicipio)
def mantener_unico_municipio(sender, instance, **kwargs):
    """
    Asegura que solo haya una configuración activa de municipio
    """
    if instance.activo:
        ConfiguracionMunicipio.objects.filter(
            activo=True
        ).exclude(
            id=instance.id
        ).update(activo=False)


@receiver(post_save, sender=ConfiguracionNotificaciones)
def mantener_unico_notificaciones(sender, instance, **kwargs):
    """
    Asegura que solo haya una configuración activa de notificaciones
    """
    if instance.activo:
        ConfiguracionNotificaciones.objects.filter(
            activo=True
        ).exclude(
            id=instance.id
        ).update(activo=False)