from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from .models import Pago

# Importación diferida para evitar importaciones circulares
def get_adeudo_predial_model():
    from adeudos.models import AdeudoPredial
    return AdeudoPredial


@receiver(post_save, sender=Pago)
def enviar_confirmacion_pago(sender, instance, created, **kwargs):
    """
    Envía confirmación de pago al contribuyente
    """
    if created and instance.estatus == 'pagado':
        # Enviar correo de confirmación
        send_mail(
            subject='Confirmación de pago recibido',
            message=f'Su pago con folio {instance.serie}-{instance.folio} por ${instance.monto_total} ha sido registrado correctamente.',
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[instance.user.email],
            fail_silently=True,
        )


@receiver(post_save, sender=Pago)
def actualizar_fecha_pago(sender, instance, created, **kwargs):
    """
    Actualiza la fecha de pago si el estado cambia a pagado
    """
    if instance.estatus == 'pagado' and not instance.fecha_pago:
        instance.fecha_pago = timezone.now()
        instance.save(update_fields=['fecha_pago'])