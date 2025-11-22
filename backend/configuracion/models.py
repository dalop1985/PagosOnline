from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class ConfiguracionMunicipio(models.Model):
    """
    Modelo para almacenar la configuración general del municipio
    """
    nombre = models.CharField(max_length=100, default='Municipio de San Pedro')
    iniciales = models.CharField(max_length=10, default='SP')
    descripcion = models.TextField(blank=True, null=True)
    correo_contacto = models.EmailField(default='contacto@ayuntamiento.gob.mx')
    telefono_contacto = models.CharField(max_length=20, default='(000) 000-0000')
    direccion_palacio = models.TextField(default='Palacio Municipal, Calle Principal #000')

    # Configuración de sistema
    max_intentos_login = models.IntegerField(default=3, validators=[MinValueValidator(1), MaxValueValidator(10)])
    tiempo_bloqueo_segundos = models.IntegerField(default=30,
                                                  validators=[MinValueValidator(10), MaxValueValidator(300)])
    dias_retencion_logs = models.IntegerField(default=30, validators=[MinValueValidator(7), MaxValueValidator(365)])

    # Configuración de documentos
    logo_url = models.URLField(blank=True, null=True)
    favicon_url = models.URLField(blank=True, null=True)
    color_principal = models.CharField(max_length=7, default='#1e40af')  # Azul #1e40af
    color_secundario = models.CharField(max_length=7, default='#0ea5e9')  # Azul claro

    # Estado
    activo = models.BooleanField(default=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Configuración del Municipio'
        verbose_name_plural = 'Configuraciones del Municipio'

    def __str__(self):
        return self.nombre

    def save(self, *args, **kwargs):
        # Solo permite un registro activo
        if self.activo:
            ConfiguracionMunicipio.objects.filter(activo=True).exclude(id=self.id).update(activo=False)
        super().save(*args, **kwargs)


class ParametroSistema(models.Model):
    """
    Modelo para parámetros específicos del sistema
    """
    clave = models.CharField(max_length=100, unique=True)
    valor = models.TextField()
    descripcion = models.TextField(blank=True, null=True)
    tipo = models.CharField(max_length=20, choices=[
        ('texto', 'Texto'),
        ('numero', 'Número'),
        ('booleano', 'Booleano'),
        ('fecha', 'Fecha'),
        ('json', 'JSON'),
    ], default='texto')
    activo = models.BooleanField(default=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Parámetro del Sistema'
        verbose_name_plural = 'Parámetros del Sistema'
        ordering = ['clave']

    def __str__(self):
        return f"{self.clave} ({self.tipo})"

    def get_valor(self):
        """Devuelve el valor en su tipo correcto"""
        if self.tipo == 'numero':
            try:
                return float(self.valor)
            except (ValueError, TypeError):
                return 0
        elif self.tipo == 'booleano':
            return self.valor.lower() in ('true', '1', 'yes', 'on')
        elif self.tipo == 'json':
            import json
            try:
                return json.loads(self.valor)
            except (json.JSONDecodeError, TypeError):
                return {}
        else:
            return self.valor


class ConfiguracionNotificaciones(models.Model):
    """
    Modelo para configuración de notificaciones automáticas
    """
    # Correos electrónicos
    habilitar_notificaciones_email = models.BooleanField(default=True)
    email_remitente = models.EmailField(default='noreply@ayuntamiento.gob.mx')
    nombre_remitente = models.CharField(max_length=100, default='Portal Ciudadano')

    # Recordatorios de adeudos
    dias_antes_vencimiento = models.IntegerField(default=7, validators=[MinValueValidator(1), MaxValueValidator(30)])
    enviar_recordatorios = models.BooleanField(default=True)

    # Notificaciones de pagos
    enviar_confirmacion_pago = models.BooleanField(default=True)
    enviar_factura_electronica = models.BooleanField(default=True)

    # Alertas de errores
    enviar_alertas_admin = models.BooleanField(default=True)
    emails_alertas = models.TextField(blank=True, null=True, help_text="Correos separados por coma")

    # Estado
    activo = models.BooleanField(default=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Configuración de Notificaciones'
        verbose_name_plural = 'Configuraciones de Notificaciones'

    def __str__(self):
        return "Configuración de Notificaciones"

    def save(self, *args, **kwargs):
        # Solo permite un registro activo
        if self.activo:
            ConfiguracionNotificaciones.objects.filter(activo=True).exclude(id=self.id).update(activo=False)
        super().save(*args, **kwargs)