from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.utils import timezone
from decimal import Decimal
from .models import AdeudoPredial, PaseCaja

# Importación diferida para evitar importaciones circulares
def get_pago_model():
    from historialPagos.models import Pago
    return Pago

@receiver(pre_save, sender=AdeudoPredial)
def calcular_adeudo_predial(sender, instance, **kwargs):
    """
    Calcula valores antes de guardar un adeudo predial
    """
    if instance.valor_catastral and instance.porcentaje_actualizacion:
        # Calcular monto de actualización si es necesario
        pass

@receiver(post_save, sender=PaseCaja)
def generar_folio_pase_caja(sender, instance, created, **kwargs):
    """
    Genera un folio único si no existe
    """
    if created and not instance.folio:
        from django.utils import timezone
        timestamp = timezone.now().strftime('%Y%m%d%H%M%S')
        instance.folio = f"{timestamp}{instance.id % 1000:03d}"
        instance.save(update_fields=['folio'])

# Señal para actualizar estado de pago - IMPORTACIÓN DIFERIDA
@receiver(post_save, sender=get_pago_model())
def actualizar_estado_pago(sender, instance, created, **kwargs):
    """
    Actualiza el estado del pago y registra la fecha de pago
    """
    if created and instance.estatus == 'pagado':
        instance.fecha_pago = timezone.now()
        instance.save(update_fields=['fecha_pago'])