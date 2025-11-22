from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from .models import BannerBienvenida


@receiver(post_save, sender=BannerBienvenida)
def actualizar_estado_banner(sender, instance, **kwargs):
    """
    Actualiza el estado del banner según las fechas
    """
    now = timezone.now()
    if instance.fecha_inicio <= now <= instance.fecha_fin:
        instance.activo = True
    else:
        instance.activo = False
    instance.save(update_fields=['activo'])