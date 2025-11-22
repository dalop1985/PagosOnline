from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class LogError(models.Model):
    """
    Modelo para almacenar logs de errores del sistema
    """
    NIVELES = [
        ('DEBUG', 'Debug'),
        ('INFO', 'Info'),
        ('WARNING', 'Warning'),
        ('ERROR', 'Error'),
        ('CRITICAL', 'Critical'),
    ]

    timestamp = models.DateTimeField(auto_now_add=True)
    nivel = models.CharField(max_length=10, choices=NIVELES, default='ERROR')
    modulo = models.CharField(max_length=255, blank=True, null=True)
    codigo_error = models.IntegerField(default=500)
    mensaje = models.TextField()
    detalle = models.TextField(blank=True, null=True)
    url = models.CharField(max_length=500, blank=True, null=True)
    metodo_http = models.CharField(max_length=10, blank=True, null=True)
    usuario = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    direccion_ip = models.GenericIPAddressField(blank=True, null=True)
    visto_admin = models.BooleanField(default=False)
    resuelto = models.BooleanField(default=False)
    contexto = models.JSONField(default=dict, blank=True)

    class Meta:
        verbose_name = 'Registro de Error'
        verbose_name_plural = 'Registros de Errores'
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.nivel}] {self.modulo} - {self.mensaje[:50]}..."

    @property
    def resumen_detalle(self):
        """Devuelve un resumen del detalle para mostrar en listados"""
        if self.detalle:
            return self.detalle[:100] + '...' if len(self.detalle) > 100 else self.detalle
        return 'No hay detalles disponibles'