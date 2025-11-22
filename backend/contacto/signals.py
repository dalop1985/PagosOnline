from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from .models import MensajeContacto


@receiver(post_save, sender=MensajeContacto)
def enviar_notificacion_mensaje(sender, instance, created, **kwargs):
    """
    Envía notificación cuando se recibe un nuevo mensaje
    """
    if created and instance.estado == 'nuevo':
        # Enviar notificación al departamento correspondiente
        if instance.departamento:
            send_mail(
                subject=f'Nuevo mensaje de contacto: {instance.asunto}',
                message=f'Ha recibido un nuevo mensaje de {instance.nombre} ({instance.email}):\n\n{instance.mensaje}',
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[instance.departamento.email],
                fail_silently=True,
            )