# backend/accounts/services.py
import random
from datetime import timedelta
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.template.exceptions import TemplateDoesNotExist
from django.utils import timezone
from .models import User
from core.municipality import MUNICIPIO

def generar_codigo():
    return str(random.randint(100000, 999999))

def _render_email(template, context):
    context.update(MUNICIPIO)
    try:
        html = render_to_string(f'emails/{template}.html', context)
    except TemplateDoesNotExist:
        html = f"<p>{context.get('mensaje', '')}</p><p>Código: {context.get('codigo', '')}</p>"
    try:
        text = render_to_string(f'emails/{template}.txt', context)
    except TemplateDoesNotExist:
        text = f"{context.get('mensaje', '')}\nCódigo: {context.get('codigo', '')}"
    return html, text

def enviar_codigo_verificacion(email, codigo):
    context = {'codigo': codigo, 'email': email, 'mensaje': 'Verifica tu correo'}
    html, text = _render_email('verificacion', context)
    msg = EmailMultiAlternatives(
        subject=f"🔐 Verifica tu correo – {MUNICIPIO['nombre']}",
        body=text,
        from_email=MUNICIPIO.get('email_remitente', 'noreply@ayuntamiento.gob.mx'),
        to=[email]
    )
    msg.attach_alternative(html, "text/html")
    try:
        msg.send()
    except Exception:
        pass

def enviar_bienvenida(email, nombre):
    context = {'nombre': nombre}
    html, text = _render_email('bienvenida', context)
    msg = EmailMultiAlternatives(
        subject=f"✅ ¡Registro exitoso! Bienvenido al Portal Ciudadano – {MUNICIPIO['nombre']}",
        body=text,
        from_email=MUNICIPIO['email_contacto'],
        to=[email]
    )
    msg.attach_alternative(html, "text/html")
    msg.send()

def enviar_codigo_recuperacion(email, codigo):
    context = {'codigo': codigo, 'email': email, 'mensaje': 'Restablece tu contraseña'}
    html, text = _render_email('recuperacion', context)
    msg = EmailMultiAlternatives(
        subject=f"🔑 Restablece tu contraseña – {MUNICIPIO['nombre']}",
        body=text,
        from_email=MUNICIPIO.get('email_remitente', 'noreply@ayuntamiento.gob.mx'),
        to=[email]
    )
    msg.attach_alternative(html, "text/html")
    try:
        msg.send()
    except Exception:
        pass

def verificar_codigo(email, codigo):
    try:
        user = User.objects.get(email=email, verification_code=codigo)
        if user.verification_expires and timezone.now() < user.verification_expires:
            return user
    except User.DoesNotExist:
        pass
    return None