from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
from django.core.paginator import Paginator, EmptyPage
from django.core.cache import cache
from django.utils import timezone
from django.http import HttpResponse
from django.template.loader import render_to_string
from django.conf import settings
from django.db import connection
from .models import Pago
from .utils import generar_recibo_pdf, generar_factura_pdf, generar_codigo_qr_base64, generar_codigo_barras_base64, generar_firma_hmac
from core.municipality import MUNICIPIO
import pdfkit
import logging
import json
from datetime import datetime

logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def historial_pagos(request):
    """
    Obtiene el historial de pagos del usuario autenticado
    con soporte para filtros y paginación
    """
    user = request.user

    # Obtener parámetros de filtro con validación
    clave_busqueda = request.GET.get('clave_catastral', '').strip()[:50]  # Limitar longitud
    fecha_inicio = request.GET.get('fecha_inicio', '')
    fecha_fin = request.GET.get('fecha_fin', '')
    tipo = request.GET.get('tipo', 'todos')
    page = max(1, int(request.GET.get('page', 1)))
    page_size = min(max(int(request.GET.get('page_size', 10)), 1), 50)  # Entre 1 y 50

    # Base queryset: solo pagos del usuario actual
    pagos = Pago.objects.filter(user=user).select_related('user').order_by('-fecha_pago')

    # Aplicar filtros con validación
    if clave_busqueda:
        pagos = pagos.filter(
            Q(clave_catastral__icontains=clave_busqueda) |
            Q(numero_licencia__icontains=clave_busqueda)
        )

    if fecha_inicio:
        try:
            fecha_inicio_dt = timezone.datetime.strptime(fecha_inicio, '%Y-%m-%d').date()
            pagos = pagos.filter(fecha_pago__date__gte=fecha_inicio_dt)
        except ValueError:
            return Response({'error': 'Formato de fecha inicio inválido'}, status=status.HTTP_400_BAD_REQUEST)

    if fecha_fin:
        try:
            fecha_fin_dt = timezone.datetime.strptime(fecha_fin, '%Y-%m-%d').date()
            pagos = pagos.filter(fecha_pago__date__lte=fecha_fin_dt)
        except ValueError:
            return Response({'error': 'Formato de fecha fin inválido'}, status=status.HTTP_400_BAD_REQUEST)

    if tipo and tipo != 'todos':
        if tipo in dict(Pago.TIPO_PAGO_CHOICES):
            pagos = pagos.filter(tipo=tipo)
        else:
            return Response({'error': 'Tipo de pago inválido'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        # Paginación
        paginator = Paginator(pagos, page_size)

        try:
            pagos_pagina = paginator.page(page)
        except (EmptyPage, ValueError):
            pagos_pagina = paginator.page(paginator.num_pages)

        # Serializar los resultados de forma segura
        resultados = []
        for pago in pagos_pagina.object_list:
            # Enmascarar información sensible si es necesario
            resultado_pago = {
                'id': pago.id,
                'tipo': pago.tipo,
                'clave_catastral': pago.clave_catastral,
                'numero_licencia': pago.numero_licencia,
                'serie': pago.serie,
                'folio': pago.folio,
                'fecha_pago': pago.fecha_pago.isoformat(),
                'fecha_registro': pago.fecha_registro.isoformat() if pago.fecha_registro else None,
                'monto_total': float(pago.monto_total),
                'impuesto_base': float(pago.impuesto_base),
                'actualizacion': float(pago.actualizacion),
                'recargos': float(pago.recargos),
                'facturado': pago.facturado,
                'estatus': pago.estatus,
                'metodo_pago': pago.metodo_pago,
                'banco': pago.banco,
                'sucursal': pago.sucursal,
                'numero_transaccion': pago.numero_transaccion,
                'nombre_contribuyente': pago.nombre_contribuyente,
            }

            # Enmascarar campos sensibles
            if pago.rfc_contribuyente:
                resultado_pago['rfc_contribuyente'] = pago.rfc_contribuyente[:4] + '***' + pago.rfc_contribuyente[-2:]

            resultados.append(resultado_pago)

        response_data = {
            'count': paginator.count,
            'page': pagos_pagina.number,
            'page_size': page_size,
            'total_pages': paginator.num_pages,
            'results': resultados
        }

        return Response(response_data, status=status.HTTP_200_OK)
    except Exception as e:
        logger.error(f"Error en historial_pagos: {str(e)}")
        return Response({
            'count': 0,
            'page': 1,
            'page_size': page_size,
            'total_pages': 0,
            'results': []
        }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def descargar_factura(request, pago_id):
    """
    Genera y devuelve la factura en formato PDF (solo si fue facturado y pertenece al usuario)
    """
    try:
        pago = Pago.objects.get(id=pago_id, user=request.user, estatus='pagado', facturado=True)

        # Verificar que el pago pertenece al usuario autenticado
        if pago.user != request.user:
            return Response({'error': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)

        return generar_factura_pdf(pago)
    except Pago.DoesNotExist:
        return Response({'error': 'Pago no encontrado o no facturado'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error al generar factura: {str(e)}")
        return Response({'error': f'Error al generar factura: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def descargar_xml(request, pago_id):
    """
    Genera y devuelve el XML de la factura (simulación)
    """
    try:
        pago = Pago.objects.get(id=pago_id, user=request.user, estatus='pagado', facturado=True)

        # Verificar que el pago pertenece al usuario autenticado
        if pago.user != request.user:
            return Response({'error': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)

        # Enmascarar RFC en la respuesta
        rfc_masked = pago.rfc_contribuyente[:4] + '***' if pago.rfc_contribuyente else 'XAXX010101000'

        xml_content = f"""<?xml version="1.0" encoding="UTF-8"?>
<factura>
  <serie>{pago.serie}</serie>
  <folio>{pago.folio}</folio>
  <fecha>{pago.fecha_pago.isoformat()}</fecha>
  <monto_total>{pago.monto_total}</monto_total>
  <rfc_contribuyente>{rfc_masked}</rfc_contribuyente>
  <clave_catastral>{pago.clave_catastral or pago.numero_licencia}</clave_catastral>
</factura>"""

        response = HttpResponse(xml_content, content_type='application/xml')
        response['Content-Disposition'] = f'attachment; filename="factura_{pago.serie}_{pago.folio}.xml"'
        return response
    except Pago.DoesNotExist:
        return Response({'error': 'Pago no encontrado o no facturado'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error al generar XML: {str(e)}")
        return Response({'error': f'Error al generar XML: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def descargar_recibo(request, pago_id):
    """
    Genera y devuelve el recibo de pago en formato PDF
    """
    try:
        # Obtener el pago del usuario actual
        pago = Pago.objects.get(id=pago_id, user=request.user, estatus='pagado')

        # Verificar que el pago pertenece al usuario autenticado
        if pago.user != request.user:
            return Response({'error': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)

        # Contexto para la plantilla del recibo
        firma = generar_firma_hmac(f"{pago.serie}|{pago.folio}")
        url_qr = f"{MUNICIPIO.get('url_portal', '').rstrip('/')}/api/pagos/verificar/recibo/?serie={pago.serie}&folio={pago.folio}&sig={firma}"
        referencia_pago = f"REC-{pago.serie}-{pago.folio}|{pago.clave_catastral or pago.numero_licencia}|{float(pago.monto_total):.2f}"
        context = {
            'pago': pago,
            'fecha_actual': timezone.now(),
            'municipio': 'San Pedro',
            'nombre_contribuyente': request.user.contribuyenteperfil.full_name if hasattr(request.user,
                                                                                          'contribuyenteperfil') else
            request.user.email.split('@')[0].title(),
            'rfc_contribuyente': pago.rfc_contribuyente,
            'codigo_qr': generar_codigo_qr_base64(url_qr),
            'codigo_barras': generar_codigo_barras_base64(referencia_pago)
        }

        # Renderizar HTML a string
        try:
            html_content = render_to_string('recibo_pago.html', context)
        except Exception as e:
            logger.error(f"Error al renderizar template recibo_pago.html: {str(e)}")
            return Response({'error': 'Error al renderizar la plantilla del recibo'},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)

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

        # Configuración para PDF
        try:
            config = pdfkit.configuration(wkhtmltopdf=settings.WKHTMLTOPDF_PATH)
            pdf = pdfkit.from_string(html_content, False, options=options, configuration=config)
        except Exception as e:
            logger.error(f"Error al generar PDF con configuración principal: {str(e)}")
            # Intentar con ruta alternativa
            try:
                config = pdfkit.configuration(wkhtmltopdf=settings.WKHTMLTOPDF_ALT_PATH)
                pdf = pdfkit.from_string(html_content, False, options=options, configuration=config)
            except Exception as e2:
                logger.error(f"Error al generar PDF con configuración alternativa: {str(e2)}")
                return Response(
                    {'error': 'Error al generar el PDF. Verifica que wkhtmltopdf esté instalado correctamente.'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Crear respuesta HTTP
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="recibo_{pago.serie}_{pago.folio}.pdf"'
        return response

    except Pago.DoesNotExist:
        return Response({'error': 'Recibo no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error general al generar recibo: {str(e)}")
        return Response({'error': f'Error al generar recibo: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def verificar_recibo(request):
    try:
        serie = (request.GET.get('serie') or '').strip()[:10]
        folio = (request.GET.get('folio') or '').strip()[:20]
        sig = (request.GET.get('sig') or '').strip()
        if not serie or not folio:
            return Response({'valido': False, 'error': 'Parámetros incompletos'}, status=status.HTTP_400_BAD_REQUEST)

        pago = Pago.objects.filter(serie=serie, folio=folio).first()
        if not pago:
            return Response({'valido': False, 'mensaje': 'Recibo no encontrado'}, status=status.HTTP_404_NOT_FOUND)

        valido = pago.estatus == 'pagado'
        if sig:
            esperado = generar_firma_hmac(f"{pago.serie}|{pago.folio}")
            if not esperado or sig != esperado:
                return Response({'valido': False, 'error': 'Firma inválida'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({
            'valido': valido,
            'serie': pago.serie,
            'folio': pago.folio,
            'estatus': pago.estatus,
            'tipo': pago.tipo,
            'monto_total': float(pago.monto_total),
            'fecha_pago': pago.fecha_pago.isoformat(),
            'identificador': pago.identificador
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'valido': False, 'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)