from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator
from decimal import Decimal

User = get_user_model()


class AdeudoPredial(models.Model):
    """
    Modelo para adeudos de impuesto predial
    """
    ESTADOS_ADEUDO = [
        ('activo', 'Activo'),
        ('pagado', 'Pagado'),
        ('condonado', 'Condonado'),
        ('prescrito', 'Prescrito'),
    ]

    clave_catastral = models.CharField(max_length=30, unique=True)
    contribuyente = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True,
                                      related_name='adeudos_prediales')
    nombre_contribuyente = models.CharField(max_length=200)
    direccion_inmueble = models.TextField()
    valor_catastral = models.DecimalField(max_digits=12, decimal_places=2,
                                          validators=[MinValueValidator(Decimal('0.01'))])
    anio_inicio = models.IntegerField()
    anio_fin = models.IntegerField()
    estatus = models.CharField(max_length=15, choices=ESTADOS_ADEUDO, default='activo')

    # Información fiscal
    porcentaje_actualizacion = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('0.00'))
    porcentaje_recargos = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('0.00'))

    # Fechas importantes
    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    fecha_ultimo_pago = models.DateTimeField(blank=True, null=True)
    anio_ultimo_periodo = models.IntegerField(null=True, blank=True)

    class Meta:
        verbose_name = 'Adeudo Predial'
        verbose_name_plural = 'Adeudos Prediales'
        indexes = [
            models.Index(fields=['clave_catastral']),
            models.Index(fields=['estatus']),
            models.Index(fields=['contribuyente']),
            models.Index(fields=['anio_inicio']),
            models.Index(fields=['anio_fin']),
        ]

    def __str__(self):
        return f"Adeudo {self.clave_catastral} - {self.nombre_contribuyente}"


class AdeudoMensualBasura(models.Model):
    """
    Modelo para adeudos de servicio de basura mensual
    """
    clave_catastral = models.CharField(max_length=30)
    anio = models.IntegerField()
    mes = models.IntegerField(choices=[(i, i) for i in range(1, 13)])
    monto = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])
    estatus = models.CharField(max_length=15, choices=AdeudoPredial.ESTADOS_ADEUDO, default='activo')
    fecha_vencimiento = models.DateField()
    fecha_pago = models.DateTimeField(blank=True, null=True)

    class Meta:
        verbose_name = 'Adeudo Mensual Basura'
        verbose_name_plural = 'Adeudos Mensuales Basura'
        unique_together = [['clave_catastral', 'anio', 'mes']]
        indexes = [
            models.Index(fields=['clave_catastral']),
            models.Index(fields=['anio', 'mes']),
            models.Index(fields=['estatus']),
        ]

    def __str__(self):
        return f"Basura {self.clave_catastral} - {self.anio}/{self.mes:02d}"


class LicenciaFuncionamiento(models.Model):
    """
    Modelo para licencias de funcionamiento
    """
    ESTADOS_LICENCIA = [
        ('activa', 'Activa'),
        ('vencida', 'Vencida'),
        ('suspendida', 'Suspendida'),
        ('cancelada', 'Cancelada'),
    ]

    numero_licencia = models.CharField(max_length=30, unique=True)
    contribuyente = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True,
                                      related_name='licencias_funcionamiento')
    nombre_razon_social = models.CharField(max_length=200)
    giro_comercial = models.CharField(max_length=200)
    direccion_establecimiento = models.TextField()
    actividad_principal = models.CharField(max_length=200)
    fecha_expedicion = models.DateField()
    fecha_vencimiento = models.DateField()
    estatus = models.CharField(max_length=15, choices=ESTADOS_LICENCIA, default='activa')
    monto_licencia = models.DecimalField(max_digits=10, decimal_places=2,
                                         validators=[MinValueValidator(Decimal('0.01'))])
    observaciones = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = 'Licencia de Funcionamiento'
        verbose_name_plural = 'Licencias de Funcionamiento'
        indexes = [
            models.Index(fields=['numero_licencia']),
            models.Index(fields=['estatus']),
            models.Index(fields=['contribuyente']),
            models.Index(fields=['fecha_vencimiento']),
        ]

    def __str__(self):
        return f"Licencia {self.numero_licencia} - {self.nombre_razon_social}"


class PaseCaja(models.Model):
    """
    Modelo para pases de caja generados
    """
    serie = models.CharField(max_length=10, default='A')
    folio = models.CharField(max_length=20, unique=True)
    contribuyente = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pases_caja')
    clave_catastral = models.CharField(max_length=30, blank=True, null=True)
    numero_licencia = models.CharField(max_length=30, blank=True, null=True)
    tipo_documento = models.CharField(max_length=20, choices=[
        ('predial', 'Impuesto Predial'),
        ('licencia', 'Licencia de Funcionamiento'),
        ('basura', 'Servicio de Basura'),
        ('otros', 'Otros Servicios'),
    ])
    total_a_pagar = models.DecimalField(max_digits=12, decimal_places=2,
                                        validators=[MinValueValidator(Decimal('0.01'))])
    fecha_generacion = models.DateTimeField(auto_now_add=True)
    fecha_vencimiento = models.DateTimeField()
    estatus = models.CharField(max_length=15, choices=[
        ('activo', 'Activo'),
        ('pagado', 'Pagado'),
        ('vencido', 'Vencido'),
        ('cancelado', 'Cancelado'),
    ], default='activo')
    observaciones = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = 'Pase de Caja'
        verbose_name_plural = 'Pases de Caja'
        indexes = [
            models.Index(fields=['folio']),
            models.Index(fields=['contribuyente']),
            models.Index(fields=['clave_catastral']),
            models.Index(fields=['numero_licencia']),
            models.Index(fields=['estatus']),
            models.Index(fields=['fecha_vencimiento']),
        ]

    def __str__(self):
        return f"Pase {self.serie}-{self.folio} - ${self.total_a_pagar}"


class PaseCajaDetalle(models.Model):
    """
    Modelo para detalles de pases de caja
    """
    pase_caja = models.ForeignKey(PaseCaja, on_delete=models.CASCADE, related_name='detalles')
    descripcion = models.CharField(max_length=200)
    cantidad = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('1.00'))
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2,
                                          validators=[MinValueValidator(Decimal('0.01'))])
    importe = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])

    class Meta:
        verbose_name = 'Detalle de Pase de Caja'
        verbose_name_plural = 'Detalles de Pases de Caja'

    def __str__(self):
        return f"{self.descripcion} - ${self.importe}"


class TramiteUsuario(models.Model):
    TIPO_TRAMITE = [
        ('predial', 'Impuesto Predial'),
        ('licencia', 'Licencia de Funcionamiento'),
        ('basura', 'Servicio de Basura'),
        ('otros', 'Otros Servicios'),
    ]
    ESTADO_TRAMITE = [
        ('iniciado', 'Iniciado'),
        ('pase_generado', 'Pase Generado'),
        ('pagado', 'Pagado'),
        ('cancelado', 'Cancelado'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tramites')
    tipo = models.CharField(max_length=20, choices=TIPO_TRAMITE)
    clave_catastral = models.CharField(max_length=30, blank=True, null=True)
    numero_licencia = models.CharField(max_length=30, blank=True, null=True)
    estado = models.CharField(max_length=20, choices=ESTADO_TRAMITE, default='iniciado')
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Trámite de Usuario'
        verbose_name_plural = 'Trámites de Usuario'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['tipo']),
            models.Index(fields=['clave_catastral']),
            models.Index(fields=['numero_licencia']),
            models.Index(fields=['estado']),
            models.Index(fields=['fecha_creacion']),
        ]

    def __str__(self):
        ref = self.clave_catastral or self.numero_licencia or ''
        return f"Trámite {self.tipo} {ref} - {self.user_id}"

# 🔥 MODELOS FALTANTES PARA CÁLCULOS FISCALES 🔥
class INPCMensual(models.Model):
    """
    Modelo para almacenar el Índice Nacional de Precios al Consumidor (INPC) mensual
    Utilizado para calcular actualizaciones de adeudos
    """
    anio = models.IntegerField()
    mes = models.IntegerField(choices=[(i, i) for i in range(1, 13)])
    valor = models.DecimalField(max_digits=10, decimal_places=6, validators=[MinValueValidator(Decimal('0.000001'))])
    fecha_publicacion = models.DateField()
    fecha_registro = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'INPC Mensual'
        verbose_name_plural = 'INPC Mensual'
        unique_together = [['anio', 'mes']]
        indexes = [
            models.Index(fields=['anio', 'mes']),
            models.Index(fields=['fecha_publicacion']),
        ]

    def __str__(self):
        return f"INPC {self.anio}/{self.mes:02d} - {self.valor}"

    @classmethod
    def obtener_factor_actualizacion(cls, anio_inicio, mes_inicio, anio_fin, mes_fin):
        """
        Calcula el factor de actualización entre dos periodos
        """
        try:
            inicio = cls.objects.get(anio=anio_inicio, mes=mes_inicio)
            fin = cls.objects.get(anio=anio_fin, mes=mes_fin)
            return fin.valor / inicio.valor
        except cls.DoesNotExist:
            # Valor por defecto si no hay datos históricos
            return Decimal('1.000000')


class TasaRecargo(models.Model):
    """
    Modelo para almacenar tasas de recargo oficiales
    Utilizado para calcular recargos por pagos extemporáneos
    """
    TIPO_RECARGO = [
        ('ordinario', 'Recargo Ordinario'),
        ('mora', 'Recargo por Mora'),
        ('ejecucion', 'Recargo por Ejecución'),
    ]

    anio = models.IntegerField()
    mes = models.IntegerField(choices=[(i, i) for i in range(1, 13)])
    tipo = models.CharField(max_length=20, choices=TIPO_RECARGO, default='ordinario')
    tasa_mensual = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])
    tasa_anual = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])
    fecha_publicacion = models.DateField()
    fecha_registro = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Tasa de Recargo'
        verbose_name_plural = 'Tasas de Recargo'
        unique_together = [['anio', 'mes', 'tipo']]
        indexes = [
            models.Index(fields=['anio', 'mes']),
            models.Index(fields=['tipo']),
            models.Index(fields=['fecha_publicacion']),
        ]

    def __str__(self):
        return f"{self.tipo} {self.anio}/{self.mes:02d} - {self.tasa_mensual}% mensual"

    @classmethod
    def obtener_tasa_recargo(cls, anio, mes, tipo='ordinario'):
        """
        Obtiene la tasa de recargo para un periodo y tipo específicos
        """
        try:
            return cls.objects.get(anio=anio, mes=mes, tipo=tipo)
        except cls.DoesNotExist:
            # Tasa por defecto si no hay datos
            return cls(tasa_mensual=Decimal('1.50'), tasa_anual=Decimal('18.00'))