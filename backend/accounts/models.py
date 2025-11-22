from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import RegexValidator


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('El correo electrónico es obligatorio')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('El superusuario debe tener is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('El superusuario debe tener is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    email = models.EmailField(unique=True)
    is_email_verified = models.BooleanField(default=False)
    verification_code = models.CharField(max_length=6, blank=True, null=True)
    verification_expires = models.DateTimeField(blank=True, null=True)
    role = models.CharField(max_length=20, choices=[
        ('contribuyente', 'Contribuyente'),
        ('admin', 'Administrador')
    ], default='contribuyente')
    is_active = models.BooleanField(default=True)

    # Eliminar campos duplicados de AbstractUser
    username = None  # Eliminar el campo username
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []
    objects = UserManager()

    # Relación con grupos y permisos
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='custom_user_set',
        blank=True,
        help_text='The groups this user belongs to.',
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='custom_user_permissions_set',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions',
    )

    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['role']),
            models.Index(fields=['is_active']),
            models.Index(fields=['is_email_verified']),
        ]

    def __str__(self):
        return self.email


class ContribuyentePerfil(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='contribuyente_perfil')

    # Información personal
    full_name = models.CharField(max_length=200)
    direccion = models.TextField()
    telefono = models.CharField(
        max_length=15,
        blank=True,
        validators=[RegexValidator(regex=r'^\+?1?\d{9,15}$', message="Teléfono inválido.")]
    )

    # Tipo de contribuyente
    tipo = models.CharField(max_length=12, choices=[
        ('nacional', 'Nacional'),
        ('extranjero', 'Extranjero')
    ], default='nacional')

    # Documentos de identificación
    rfc = models.CharField(
        max_length=13,
        blank=True,
        null=True,
        validators=[RegexValidator(regex=r'^[A-Z]{3,4}\d{6}[A-Z0-9]{2,3}$', message="RFC inválido.")]
    )
    curp = models.CharField(
        max_length=18,
        blank=True,
        null=True,
        validators=[RegexValidator(regex=r'^[A-Z]{4}\d{6}[A-Z]{6}[A-Z0-9]\d$', message="CURP inválida.")]
    )
    numero_pasaporte = models.CharField(max_length=20, blank=True, null=True)

    # Documentos adjuntos
    documento_frente = models.FileField(upload_to='documentos/', blank=True, null=True)  # INE frente
    documento_reverso = models.FileField(upload_to='documentos/', blank=True, null=True)  # INE reverso
    documento_extra = models.FileField(upload_to='documentos/', blank=True, null=True)  # Pasaporte o carta poder

    # Estado de validación
    estatus_validacion = models.CharField(max_length=12, default='pendiente', choices=[
        ('pendiente', 'Pendiente'),
        ('aceptado', 'Aceptado'),
        ('rechazado', 'Rechazado')
    ])

    fecha_registro = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Perfil de Contribuyente'
        verbose_name_plural = 'Perfiles de Contribuyentes'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['estatus_validacion']),
            models.Index(fields=['rfc']),
            models.Index(fields=['curp']),
        ]

    def __str__(self):
        return f"Perfil de {self.full_name} ({self.user.email})"

    def save(self, *args, **kwargs):
        """Validaciones antes de guardar"""
        # Validar que no se repitan RFC/CURP entre usuarios activos
        if self.rfc:
            existing = ContribuyentePerfil.objects.filter(
                rfc=self.rfc
            ).exclude(user=self.user).first()
            if existing:
                raise ValueError("Este RFC ya está registrado por otro usuario.")

        if self.curp:
            existing = ContribuyentePerfil.objects.filter(
                curp=self.curp
            ).exclude(user=self.user).first()
            if existing:
                raise ValueError("Esta CURP ya está registrada por otro usuario.")

        super().save(*args, **kwargs)