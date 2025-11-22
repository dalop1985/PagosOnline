from django.db.models.signals import pre_save
from django.dispatch import receiver
from django.utils import timezone
from .models import Anuncio


@receiver(pre_save, sender=Anuncio)
def actualizar_estado_anuncio(sender, instance, **kwargs):
    """
    Actualiza el estado del anuncio según las fechas
    """
    if instance.fecha_vencimiento and instance.fecha_vencimiento < timezone.now():
        instance.estado = 'vencido'

    if instance.estado == 'activo' and not instance.fecha_publicacion:
        instance.fecha_publicacion = timezone.now()