from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator
from decimal import Decimal

User = get_user_model()


class Pago(models.Model):
    """
    Modelo para registrar pagos realizados por usuarios
    """
    ESTADOS_PAGO = [
        ('pendiente', 'Pendiente'),
        ('pagado', 'Pagado'),
        ('fallido', 'Fallido'),
        ('cancelado', 'Cancelado'),
    ]

    TIPO_PAGO_CHOICES = [
        ('impuesto_predial', 'Impuesto Predial'),
        ('licencia', 'Licencia de Funcionamiento'),
        ('basura', 'Servicio de Basura'),
        ('agua', 'Agua Potable'),
        ('otros', 'Otros Servicios'),
    ]

    METODOS_PAGO = [
        ('efectivo', 'Efectivo'),
        ('tarjeta', 'Tarjeta de Débito/Crédito'),
        ('transferencia', 'Transferencia Bancaria'),
        ('portal', 'Portal en Línea'),
        ('banco', 'Banco'),
        ('otros', 'Otros'),
    ]

    # Información del pago
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pagos')
    tipo = models.CharField(max_length=20, choices=TIPO_PAGO_CHOICES)
    estatus = models.CharField(max_length=15, choices=ESTADOS_PAGO, default='pendiente')

    # Identificadores
    clave_catastral = models.CharField(max_length=30, blank=True, null=True)
    numero_licencia = models.CharField(max_length=30, blank=True, null=True)

    # Serie y folio del comprobante
    serie = models.CharField(max_length=10, default='A')
    folio = models.CharField(max_length=20, unique=True)

    # Montos
    monto_total = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])
    impuesto_base = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    actualizacion = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    recargos = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))

    # Información del pago
    metodo_pago = models.CharField(max_length=20, choices=METODOS_PAGO, blank=True, null=True)
    banco = models.CharField(max_length=100, blank=True, null=True)
    sucursal = models.CharField(max_length=100, blank=True, null=True)
    numero_transaccion = models.CharField(max_length=50, blank=True, null=True)
    autorizacion = models.CharField(max_length=50, blank=True, null=True)

    # Información fiscal
    facturado = models.BooleanField(default=False)
    identificador = models.CharField(max_length=100, blank=True, null=True)
    referencia_pago = models.CharField(max_length=100, blank=True, null=True)
    codigo_barras = models.CharField(max_length=100, blank=True, null=True)

    # Información del contribuyente
    nombre_contribuyente = models.CharField(max_length=200)
    rfc_contribuyente = models.CharField(max_length=13, blank=True, null=True)

    # Fechas
    fecha_pago = models.DateTimeField()
    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Pago'
        verbose_name_plural = 'Pagos'
        ordering = ['-fecha_pago']
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['clave_catastral']),
            models.Index(fields=['numero_licencia']),
            models.Index(fields=['folio']),
            models.Index(fields=['estatus']),
            models.Index(fields=['tipo']),
            models.Index(fields=['fecha_pago']),
            models.Index(fields=['user', 'fecha_pago']),
            models.Index(fields=['clave_catastral', 'fecha_pago']),
        ]

    def __str__(self):
        return f"{self.tipo} - {self.folio} - ${self.monto_total}"

    @property
    def total_impuestos(self):
        """Calcula el total de impuestos (base + actualización)"""
        return self.impuesto_base + self.actualizacion

    def save(self, *args, **kwargs):
        """Validaciones antes de guardar"""
        # Validar que tenga al menos clave catastral o número de licencia
        if not self.clave_catastral and not self.numero_licencia:
            raise ValueError("Debe proporcionar clave catastral o número de licencia")

        # Generar folio si no existe
        if not self.folio:
            from django.utils import timezone
            timestamp = timezone.now().strftime('%Y%m%d%H%M%S')
            self.folio = f"{timestamp}{self.user.id % 1000:03d}"

        super().save(*args, **kwargs)

    def puede_descargar_recibo(self):
        """Verifica si el recibo puede ser descargado"""
        return self.estatus == 'pagado'

    def puede_facturar(self):
        """Verifica si puede ser facturado"""
        return self.estatus == 'pagado' and not self.facturado