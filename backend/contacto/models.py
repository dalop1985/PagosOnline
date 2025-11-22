from django.db import models
from django.core.validators import RegexValidator
from django.utils import timezone


class DepartamentoContacto(models.Model):
    """
    Modelo para departamentos de contacto
    """
    nombre = models.CharField(max_length=100, unique=True)
    descripcion = models.TextField(blank=True, null=True)
    email = models.EmailField()
    telefono = models.CharField(
        max_length=20,
        validators=[RegexValidator(regex=r'^\+?1?\d{9,15}$', message="Teléfono inválido.")]
    )
    extension = models.CharField(max_length=10, blank=True, null=True)
    horario_atencion = models.TextField()
    activo = models.BooleanField(default=True)
    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Departamento de Contacto'
        verbose_name_plural = 'Departamentos de Contacto'
        ordering = ['nombre']
        indexes = [
            models.Index(fields=['activo']),
            models.Index(fields=['email']),
        ]

    def __str__(self):
        return self.nombre


class MensajeContacto(models.Model):
    """
    Modelo para mensajes de contacto
    """
    ESTADOS = [
        ('nuevo', 'Nuevo'),
        ('en_proceso', 'En Proceso'),
        ('resuelto', 'Resuelto'),
        ('cerrado', 'Cerrado'),
    ]

    TIPOS_MENSAJE = [
        ('consulta', 'Consulta'),
        ('queja', 'Queja'),
        ('sugerencia', 'Sugerencia'),
        ('reclamo', 'Reclamo'),
        ('otro', 'Otro'),
    ]

    nombre = models.CharField(max_length=100)
    email = models.EmailField()
    telefono = models.CharField(
        max_length=20,
        blank=True,
        validators=[RegexValidator(regex=r'^\+?1?\d{9,15}$', message="Teléfono inválido.")]
    )
    tipo = models.CharField(max_length=20, choices=TIPOS_MENSAJE, default='consulta')
    asunto = models.CharField(max_length=200)
    mensaje = models.TextField()
    departamento = models.ForeignKey(DepartamentoContacto, on_delete=models.SET_NULL, null=True, blank=True)

    # Estado y seguimiento
    estado = models.CharField(max_length=20, choices=ESTADOS, default='nuevo')
    prioridad = models.CharField(max_length=10, choices=[
        ('baja', 'Baja'),
        ('media', 'Media'),
        ('alta', 'Alta'),
        ('urgente', 'Urgente'),
    ], default='media')

    # Información de seguimiento
    fecha_envio = models.DateTimeField(auto_now_add=True)
    fecha_respuesta = models.DateTimeField(blank=True, null=True)
    respuesta = models.TextField(blank=True, null=True)
    respondido_por = models.CharField(max_length=100, blank=True, null=True)

    # Metadatos
    ip_origen = models.GenericIPAddressField(blank=True, null=True)
    user_agent = models.TextField(blank=True, null=True)
    leido = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Mensaje de Contacto'
        verbose_name_plural = 'Mensajes de Contacto'
        ordering = ['-fecha_envio']
        indexes = [
            models.Index(fields=['estado']),
            models.Index(fields=['tipo']),
            models.Index(fields=['prioridad']),
            models.Index(fields=['fecha_envio']),
            models.Index(fields=['leido']),
            models.Index(fields=['departamento']),
        ]

    def __str__(self):
        return f"{self.asunto} - {self.nombre} ({self.email})"

    def marcar_como_respondido(self, respuesta_texto, respondido_por_nombre):
        """Marca el mensaje como respondido"""
        self.estado = 'resuelto'
        self.fecha_respuesta = timezone.now()
        self.respuesta = respuesta_texto
        self.respondido_por = respondido_por_nombre
        self.save()