from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator, MaxValueValidator


class Anuncio(models.Model):
    """
    Modelo para anuncios del municipio
    """
    CATEGORIAS = [
        ('general', 'General'),
        ('servicios', 'Servicios'),
        ('impuestos', 'Impuestos'),
        ('eventos', 'Eventos'),
        ('alertas', 'Alertas'),
        ('novedades', 'Novedades'),
    ]

    ESTADOS = [
        ('borrador', 'Borrador'),
        ('activo', 'Activo'),
        ('vencido', 'Vencido'),
        ('archivado', 'Archivado'),
    ]

    titulo = models.CharField(max_length=200)
    contenido = models.TextField()
    categoria = models.CharField(max_length=20, choices=CATEGORIAS, default='general')
    estado = models.CharField(max_length=20, choices=ESTADOS, default='borrador')
    destacado = models.BooleanField(default=False)
    prioridad = models.IntegerField(default=1, validators=[MinValueValidator(1), MaxValueValidator(5)])

    # Fechas
    fecha_publicacion = models.DateTimeField(default=timezone.now)
    fecha_vencimiento = models.DateTimeField(blank=True, null=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    # Imagen
    imagen = models.ImageField(upload_to='anuncios/', blank=True, null=True)
    url_enlace = models.URLField(blank=True, null=True)

    # Metadatos
    autor = models.CharField(max_length=100, blank=True, null=True)
    tags = models.CharField(max_length=200, blank=True, null=True, help_text="Etiquetas separadas por coma")

    class Meta:
        verbose_name = 'Anuncio'
        verbose_name_plural = 'Anuncios'
        ordering = ['-destacado', '-prioridad', '-fecha_publicacion']
        indexes = [
            models.Index(fields=['estado']),
            models.Index(fields=['categoria']),
            models.Index(fields=['destacado']),
            models.Index(fields=['fecha_vencimiento']),
            models.Index(fields=['fecha_publicacion']),
            models.Index(fields=['prioridad']),
        ]

    def __str__(self):
        return self.titulo

    def is_active(self):
        """Verifica si el anuncio está activo"""
        if self.estado != 'activo':
            return False
        if self.fecha_vencimiento and self.fecha_vencimiento < timezone.now():
            return False
        return True

    def save(self, *args, **kwargs):
        """Validaciones antes de guardar"""
        if self.estado == 'activo' and not self.fecha_publicacion:
            self.fecha_publicacion = timezone.now()

        super().save(*args, **kwargs)