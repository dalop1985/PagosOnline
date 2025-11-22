import random
import string
from datetime import datetime
import base64
from io import BytesIO
from barcode import Code128
from barcode.writer import ImageWriter
from PIL import Image, ImageDraw, ImageFont
import hmac
import hashlib


def generar_serie_folio(tipo_pago):
    """
    Genera una serie y folio únicos para el recibo
    Serie: A para predial, B para licencias, C para basura
    Folio: número secuencial de 8 dígitos
    """
    series = {
        'impuesto_predial': 'A',
        'licencia': 'B',
        'basura': 'C'
    }

    serie = series.get(tipo_pago, 'X')
    # En producción, esto sería un contador en la base de datos
    folio_numero = random.randint(10000000, 99999999)
    folio = str(folio_numero)

    return serie, folio


def generar_codigo_barras(pago_id, monto_total):
    """
    Genera un código de barras único para el pago
    Formato: ID del pago + monto total sin decimales (máx 20 caracteres)
    """
    try:
        # Limpiar y normalizar
        monto_str = str(monto_total).replace('.', '').replace(',', '')[:8]
        codigo_base = f"{pago_id}{monto_str}"
        return ''.join(filter(str.isdigit, codigo_base))[:20]
    except:
        return f"{pago_id}000000000"


def generar_codigo_barras_base64(codigo):
    """
    Genera un código de barras Code128 en base64
    """
    try:
        if not codigo:
            raise ValueError("Código vacío")

        # Limpiar y normalizar el código
        codigo_limpio = ''.join(filter(str.isalnum, str(codigo))).upper()[:20]
        if not codigo_limpio:
            codigo_limpio = "00000000000000000000"

        # Configurar ImageWriter
        writer_options = {
            'module_width': 0.15,
            'module_height': 10.0,
            'quiet_zone': 1.0,
            'font_size': 8,
            'text_distance': 3.0,
            'background': 'white',
            'foreground': 'black',
            'write_text': False,
        }
        writer = ImageWriter()
        writer.set_options(writer_options)

        # Generar en memoria
        buffer = BytesIO()
        barcode = Code128(codigo_limpio, writer=writer)
        barcode.write(buffer)

        # Convertir a base64
        buffer.seek(0)
        img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        return f"image/png;base64,{img_base64}"

    except Exception as e:
        print(f"[ERROR BARRAS] {str(e)}")
        return None


def generar_codigo_qr_base64(texto):
    try:
        import qrcode
        buffer = BytesIO()
        qr = qrcode.QRCode(version=1, box_size=4, border=2)
        qr.add_data(str(texto))
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        img.save(buffer, format="PNG")
        buffer.seek(0)
        img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        return f"image/png;base64,{img_base64}"
    except Exception:
        try:
            img = Image.new('RGB', (160, 160), 'white')
            draw = ImageDraw.Draw(img)
            draw.rectangle([0, 0, 159, 159], outline='black')
            draw.text((12, 70), f"QR:{str(texto)[:20]}", fill='black')
            buffer = BytesIO()
            img.save(buffer, format="PNG")
            buffer.seek(0)
            img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            return f"image/png;base64,{img_base64}"
        except Exception:
            return None

def generar_firma_hmac(mensaje):
    try:
        from django.conf import settings
        clave = settings.SECRET_KEY.encode('utf-8')
        return hmac.new(clave, str(mensaje).encode('utf-8'), hashlib.sha256).hexdigest()
    except Exception:
        return None

def generar_recibo_pdf(pago):
    """
    Genera un PDF del recibo de pago
    """
    from django.http import HttpResponse
    from django.template.loader import render_to_string
    import pdfkit

    try:
        # Contexto para la plantilla
        from core.municipality import MUNICIPIO
        url_qr = f"{MUNICIPIO.get('url_portal', '').rstrip('/')}/api/pagos/verificar/recibo/?serie={pago.serie}&folio={pago.folio}"
        referencia_pago = f"REC-{pago.serie}-{pago.folio}|{pago.clave_catastral or pago.numero_licencia}|{float(pago.monto_total):.2f}"
        context = {
            'pago': pago,
            'fecha_actual': datetime.now(),
            'municipio': 'San Pedro',
            'codigo_qr': generar_codigo_qr_base64(url_qr),
            'codigo_barras': generar_codigo_barras_base64(referencia_pago)
        }

        # Renderizar HTML
        html_content = render_to_string('recibo_pago.html', context)

        # Opciones de PDF
        options = {
            'page-size': 'A4',
            'margin-top': '10mm',
            'margin-right': '10mm',
            'margin-bottom': '10mm',
            'margin-left': '10mm',
            'encoding': 'UTF-8',
            'quiet': ''
        }

        from django.conf import settings
        config = pdfkit.configuration(wkhtmltopdf=settings.WKHTMLTOPDF_PATH)
        pdf = pdfkit.from_string(html_content, False, options=options, configuration=config)

        # Crear respuesta HTTP
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="recibo_{pago.serie}_{pago.folio}.pdf"'
        return response

    except Exception as e:
        try:
            from django.conf import settings
            config = pdfkit.configuration(wkhtmltopdf=settings.WKHTMLTOPDF_ALT_PATH)
            pdf = pdfkit.from_string(html_content, False, options=options, configuration=config)
            response = HttpResponse(pdf, content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="recibo_{pago.serie}_{pago.folio}.pdf"'
            return response
        except Exception:
            return HttpResponse(f'Error al generar recibo: {str(e)}', status=500)


def generar_factura_pdf(pago):
    """
    Genera un PDF de la factura (similar al recibo pero con datos fiscales)
    """
    # Esta función sería similar a generar_recibo_pdf pero con plantilla de factura
    # Para brevedad, reutilizamos la misma lógica por ahora
    return generar_recibo_pdf(pago)