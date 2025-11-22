from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from .models import ContribuyentePerfil

User = get_user_model()


@receiver(post_save, sender=User)
def crear_perfil_usuario(sender, instance, created, **kwargs):
    """
    Crea un perfil de contribuyente cuando se crea un usuario
    """
    if created:
        ContribuyentePerfil.objects.create(
            user=instance,
            full_name=instance.email.split('@')[0],  # Valor por defecto
            direccion='Dirección no registrada',     # Valor por defecto
            tipo='nacional'                          # Valor por defecto
        )


@receiver(post_save, sender=User)
def guardar_perfil_usuario(sender, instance, **kwargs):
    """
    Asegura que el perfil de contribuyente exista cuando se guarda el usuario,
    sin forzar un guardado del perfil en cada actualización del usuario
    """
    try:
        _ = instance.contribuyente_perfil
    except ContribuyentePerfil.DoesNotExist:
        ContribuyentePerfil.objects.create(
            user=instance,
            full_name=instance.email.split('@')[0],
            direccion='Dirección no registrada',
            tipo='nacional'
        )