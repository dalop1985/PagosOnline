from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class TramiteMunicipio(models.Model):
    """
    Modelo para servicios/trámites del municipio
    """
    CATEGORIAS = [
        ('impuestos', 'Impuestos'),
        ('licencias', 'Licencias'),
        ('servicios', 'Servicios'),
        ('documentos', 'Documentos'),
        ('otros', 'Otros'),
    ]

    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    categoria = models.CharField(max_length=20, choices=CATEGORIAS)
    icono = models.CharField(max_length=50, default='FileText')
    url_tramite = models.URLField(blank=True, null=True)
    activo = models.BooleanField(default=True)
    orden = models.IntegerField(default=1, validators=[MinValueValidator(1)])
    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Trámite del Municipio'
        verbose_name_plural = 'Trámites del Municipio'
        ordering = ['orden', 'nombre']
        indexes = [
            models.Index(fields=['categoria']),
            models.Index(fields=['activo']),
            models.Index(fields=['orden']),
        ]

    def __str__(self):
        return self.nombre


class EstadisticaMunicipio(models.Model):
    """
    Modelo para estadísticas del municipio
    """
    etiqueta = models.CharField(max_length=100)
    numero = models.IntegerField(validators=[MinValueValidator(0)])
    descripcion = models.TextField(blank=True, null=True)
    icono = models.CharField(max_length=50, default='BarChart3')
    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Estadística del Municipio'
        verbose_name_plural = 'Estadísticas del Municipio'
        ordering = ['-numero']

    def __str__(self):
        return f"{self.etiqueta}: {self.numero}"


class BannerBienvenida(models.Model):
    """
    Modelo para banners de bienvenida
    """
    titulo = models.CharField(max_length=200)
    subtitulo = models.CharField(max_length=300, blank=True, null=True)
    descripcion = models.TextField(blank=True, null=True)
    imagen = models.ImageField(upload_to='banners/', blank=True, null=True)
    url_destino = models.URLField(blank=True, null=True)
    activo = models.BooleanField(default=True)
    prioridad = models.IntegerField(default=1, validators=[MinValueValidator(1), MaxValueValidator(10)])
    fecha_inicio = models.DateTimeField()
    fecha_fin = models.DateTimeField()
    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Banner de Bienvenida'
        verbose_name_plural = 'Banners de Bienvenida'
        ordering = ['-prioridad', '-fecha_inicio']
        indexes = [
            models.Index(fields=['activo']),
            models.Index(fields=['prioridad']),
            models.Index(fields=['fecha_inicio', 'fecha_fin']),
        ]

    def __str__(self):
        return self.titulo

    def is_active(self):
        """Verifica si el banner está activo"""
        from django.utils import timezone
        now = timezone.now()
        return (self.activo and
                self.fecha_inicio <= now <= self.fecha_fin)