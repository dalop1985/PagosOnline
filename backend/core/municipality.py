# backend/core/municipality.py
MUNICIPIO = {
    'nombre': 'Municipio de San Pedro',
    'iniciales': 'SP',
    'descripcion': 'Gobierno Municipal de San Pedro - Servicios Digitales',
    'correo_contacto': 'contacto@ayuntamiento.gob.mx',
    'telefono_contacto': '(000) 000-0000',
    'direccion_palacio': 'Palacio Municipal, Calle Principal #000',
    'logo_url': '/static/images/logo.png',
    'favicon_url': '/static/images/favicon.ico',
    'color_principal': '#1e40af',  # Azul #1e40af
    'color_secundario': '#0ea5e9', # Azul claro
    'dias_retencion_logs': 30,
    'max_intentos_login': 3,
    'tiempo_bloqueo_segundos': 30,
    'email_remitente': 'noreply@ayuntamiento.gob.mx',
    'nombre_remitente': 'Portal Ciudadano',
    'dias_antes_vencimiento': 7,
    'habilitar_notificaciones_email': True,
    'enviar_recordatorios': True,
    'enviar_confirmacion_pago': True,
    'enviar_factura_electronica': True,
    'enviar_alertas_admin': True,
    'emails_alertas': 'admin@ayuntamiento.gob.mx',
    'webhook_pago': 'https://api.pagos.gob.mx/webhook',
    'url_portal': 'https://portal.sanpedro.gob.mx',
}