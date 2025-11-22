from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.utils import timezone
from .models import LogError
import logging

logger = logging.getLogger(__name__)

# Importación diferida para evitar importaciones circulares
def get_user_model():
    from django.contrib.auth import get_user_model
    return get_user_model()

@receiver(post_save, sender=LogError)
def log_error_saved(sender, instance, created, **kwargs):
    """
    Señal que se ejecuta cuando se guarda un LogError
    """
    if created:
        # Registrar en logs estándar que se creó un nuevo error
        logger.info(f"Nuevo error registrado: [{instance.nivel}] {instance.modulo} - {instance.mensaje[:100]}...")
    else:
        # Registrar si se actualiza un error existente
        logger.info(f"Error actualizado: ID {instance.id} - {instance.mensaje[:100]}...")

@receiver(post_delete, sender=LogError)
def log_error_deleted(sender, instance, **kwargs):
    """
    Señal que se ejecuta cuando se elimina un LogError
    """
    logger.info(f"Error eliminado: ID {instance.id} - {instance.mensaje[:100]}...")

@receiver(post_save, sender=get_user_model())
def user_activity_logged(sender, instance, created, **kwargs):
    """
    Señal para registrar actividad de usuarios (opcional)
    """
    if created:
        LogError.objects.create(
            timestamp=timezone.now(),
            nivel='INFO',
            modulo='user_management',
            codigo_error=200,
            mensaje=f'Nuevo usuario registrado: {instance.email}',
            detalle=f'Usuario {instance.email} creado con ID {instance.id}',
            usuario=instance,
            visto_admin=True,
            resuelto=True
        )