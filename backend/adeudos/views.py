from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q, Sum
from django.utils import timezone
from django.core.exceptions import ObjectDoesNotExist
from django.db import connection
from django.db.utils import ProgrammingError, OperationalError
from decimal import Decimal, ROUND_HALF_UP
from django.db import transaction
import os
from .models import AdeudoPredial, AdeudoMensualBasura, LicenciaFuncionamiento, PaseCaja, PaseCajaDetalle, INPCMensual, \
    TasaRecargo, TramiteUsuario
from .utils import calcular_adeudo_predial as calcular_adeudo_predial_util, obtener_periodos_pendientes, calcular_adeudo_predial_por_periodos
from accounts.models import ContribuyentePerfil
from historialPagos.utils import generar_codigo_qr_base64, generar_codigo_barras_base64, generar_firma_hmac
from core.municipality import MUNICIPIO


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def buscar_adeudo_predial(request, clave_catastral):
    """
    Busca un adeudo predial por clave catastral
    """
    try:
        # Buscar adeudo predial
        adeudo = AdeudoPredial.objects.get(clave_catastral=clave_catastral, estatus='activo')


        # Calcular el adeudo actualizado
        resultado = calcular_adeudo_predial_util(adeudo)

        return Response({
            'clave_catastral': adeudo.clave_catastral,
            'nombre_contribuyente': adeudo.nombre_contribuyente,
            'direccion_inmueble': adeudo.direccion_inmueble,
            'valor_catastral': float(adeudo.valor_catastral),
            'total_a_pagar': float(resultado['total_a_pagar']),
            'detalles_periodos': resultado['detalles_periodos'],
            'anio_inicio': adeudo.anio_inicio,
            'anio_fin': adeudo.anio_fin
        })

    except AdeudoPredial.DoesNotExist:
        return Response({'error': 'Adeudo predial no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al buscar adeudo'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': f'Error al buscar adeudo: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def calcular_adeudo_predial(request, clave_catastral):
    """
    Calcula el adeudo predial actualizado por clave catastral
    """
    try:
        adeudo = AdeudoPredial.objects.get(clave_catastral=clave_catastral, estatus='activo')


        # Calcular adeudo
        resultado = calcular_adeudo_predial_util(adeudo)

        return Response(resultado)

    except AdeudoPredial.DoesNotExist:
        return Response({'error': 'Adeudo predial no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al calcular adeudo'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': f'Error al calcular adeudo: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def buscar_licencia(request, numero_licencia):
    """
    Busca una licencia de funcionamiento por número de licencia
    """
    try:
        licencia = LicenciaFuncionamiento.objects.get(
            numero_licencia=numero_licencia,
            estatus__in=['activa', 'vencida']
        )


        return Response({
            'numero_licencia': licencia.numero_licencia,
            'nombre_razon_social': licencia.nombre_razon_social,
            'giro_comercial': licencia.giro_comercial,
            'direccion_establecimiento': licencia.direccion_establecimiento,
            'actividad_principal': licencia.actividad_principal,
            'fecha_expedicion': licencia.fecha_expedicion.isoformat(),
            'fecha_vencimiento': licencia.fecha_vencimiento.isoformat(),
            'estatus': licencia.estatus,
            'monto_licencia': float(licencia.monto_licencia),
            'observaciones': licencia.observaciones
        })

    except LicenciaFuncionamiento.DoesNotExist:
        return Response({'error': 'Licencia no encontrada'}, status=status.HTTP_404_NOT_FOUND)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al buscar licencia'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': f'Error al buscar licencia: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generar_documento_predial(request, clave_catastral):
    """
    Genera un documento PDF con el detalle del adeudo predial
    """
    try:
        adeudo = AdeudoPredial.objects.get(clave_catastral=clave_catastral, estatus='activo')


        # Calcular adeudo
        resultado = calcular_adeudo_predial_util(adeudo)

        # Generar Pase de Caja
        pase_caja = PaseCaja.objects.create(
            contribuyente=request.user,
            clave_catastral=clave_catastral,
            tipo_documento='predial',
            total_a_pagar=resultado['total_a_pagar'],
            fecha_vencimiento=timezone.now() + timezone.timedelta(days=15),
            estatus='activo'
        )

        # Crear detalles del pase de caja
        for periodo in resultado['detalles_periodos']:
            PaseCajaDetalle.objects.create(
                pase_caja=pase_caja,
                descripcion=f"Impuesto Predial {periodo['anio']} - {periodo['periodo']}",
                cantidad=1,
                precio_unitario=periodo['total'],
                importe=periodo['total']
            )

        # Aquí iría la generación del PDF usando pdfkit
        # Por ahora, devolvemos los datos para el frontend

        return Response({
            'pase_caja_id': pase_caja.id,
            'serie': pase_caja.serie,
            'folio': pase_caja.folio,
            'total_a_pagar': float(pase_caja.total_a_pagar),
            'fecha_vencimiento': pase_caja.fecha_vencimiento.isoformat(),
            'detalles': resultado['detalles_periodos']
        })

    except AdeudoPredial.DoesNotExist:
        return Response({'error': 'Adeudo predial no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al generar documento'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': f'Error al generar documento: {str(e)}'},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def buscar_adeudo(request):
    """
    Búsqueda general de adeudos por clave catastral o número de licencia
    """
    clave_catastral = request.GET.get('clave_catastral')
    numero_licencia = request.GET.get('numero_licencia')

    if not clave_catastral and not numero_licencia:
        return Response({'error': 'Se requiere clave_catastral o numero_licencia'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        resultado = {}

        if clave_catastral:
            # Buscar adeudo predial
            try:
                adeudo = AdeudoPredial.objects.get(clave_catastral=clave_catastral, estatus='activo')


                resultado['predial'] = {
                    'clave_catastral': adeudo.clave_catastral,
                    'nombre_contribuyente': adeudo.nombre_contribuyente,
                    'direccion_inmueble': adeudo.direccion_inmueble,
                    'valor_catastral': float(adeudo.valor_catastral),
                    'anio_inicio': adeudo.anio_inicio,
                    'anio_fin': adeudo.anio_fin
                }
            except AdeudoPredial.DoesNotExist:
                resultado['predial'] = None

        if numero_licencia:
            # Buscar licencia
            try:
                licencia = LicenciaFuncionamiento.objects.get(
                    numero_licencia=numero_licencia,
                    estatus__in=['activa', 'vencida']
                )


                resultado['licencia'] = {
                    'numero_licencia': licencia.numero_licencia,
                    'nombre_razon_social': licencia.nombre_razon_social,
                    'giro_comercial': licencia.giro_comercial,
                    'direccion_establecimiento': licencia.direccion_establecimiento,
                    'fecha_vencimiento': licencia.fecha_vencimiento.isoformat(),
                    'estatus': licencia.estatus,
                    'monto_licencia': float(licencia.monto_licencia)
                }
            except LicenciaFuncionamiento.DoesNotExist:
                resultado['licencia'] = None

        return Response(resultado)

    except Exception as e:
        return Response({'error': f'Error en búsqueda: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def calcular_adeudo(request):
    """
    Cálculo general de adeudos con parámetros personalizados
    """
    try:
        data = request.data
        clave_catastral = data.get('clave_catastral')
        anios = data.get('anios', [])
        periodos = data.get('periodos', [])
        incluir_actualizacion = data.get('incluir_actualizacion', True)
        incluir_recargos = data.get('incluir_recargos', True)

        if not clave_catastral:
            return Response({'error': 'Se requiere clave_catastral'}, status=status.HTTP_400_BAD_REQUEST)

        adeudo = AdeudoPredial.objects.get(clave_catastral=clave_catastral, estatus='activo')


        # Calcular adeudo con parámetros personalizados
        resultado = calcular_adeudo_predial_por_periodos(
            adeudo,
            anios_seleccionados=anios,
            periodos_seleccionados=periodos,
            incluir_actualizacion=incluir_actualizacion,
            incluir_recargos=incluir_recargos
        )

        return Response(resultado)

    except AdeudoPredial.DoesNotExist:
        return Response({'error': 'Adeudo no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al calcular adeudo'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': f'Error al calcular adeudo: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_periodos_disponibles(request, clave_catastral):
    """
    Obtiene los periodos disponibles para un adeudo predial
    """
    try:
        adeudo = AdeudoPredial.objects.get(clave_catastral=clave_catastral, estatus='activo')


        periodos = obtener_periodos_pendientes(adeudo)

        return Response({
            'clave_catastral': adeudo.clave_catastral,
            'anio_inicio': adeudo.anio_inicio,
            'anio_fin': adeudo.anio_fin,
            'periodos_disponibles': periodos
        })

    except AdeudoPredial.DoesNotExist:
        return Response({'error': 'Adeudo no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al obtener periodos'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': f'Error al obtener periodos: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def schema_health(request):
    try:
        if not (getattr(request.user, 'is_superuser', False) or getattr(request.user, 'role', '') == 'admin'):
            return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)

        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT TABLE_SCHEMA, TABLE_NAME
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_NAME IN ('adeudos_adeudopredial', 'adeudos_licenciafuncionamiento')
                """
            )
            tablas = [{'schema': row[0], 'name': row[1]} for row in cursor.fetchall()]

        nombres = {t['name'] for t in tablas}
        return Response({
            'requires': ['adeudos_adeudopredial', 'adeudos_licenciafuncionamiento'],
            'found': list(nombres),
            'missing': [t for t in ['adeudos_adeudopredial', 'adeudos_licenciafuncionamiento'] if t not in nombres],
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def attach_demo_to_user(request):
    try:
        user = request.user
        clave = request.data.get('clave_catastral', '90201200891401010')
        numero = request.data.get('numero_licencia', 'LIC20240001')

        updated = {}

        try:
            adeudo = AdeudoPredial.objects.get(clave_catastral=clave)
            adeudo.contribuyente = user
            adeudo.save(update_fields=['contribuyente'])
            updated['predial'] = adeudo.clave_catastral
        except AdeudoPredial.DoesNotExist:
            updated['predial'] = None

        try:
            lic = LicenciaFuncionamiento.objects.get(numero_licencia=numero)
            lic.contribuyente = user
            lic.save(update_fields=['contribuyente'])
            updated['licencia'] = lic.numero_licencia
        except LicenciaFuncionamiento.DoesNotExist:
            updated['licencia'] = None

        return Response({'updated': updated}, status=status.HTTP_200_OK)
    except (ProgrammingError, OperationalError) as e:
        return Response({'error': 'Error de base de datos al asociar datos'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def actualizar_inpc_tasas_admin(request):
    try:
        if not (getattr(request.user, 'is_superuser', False) or getattr(request.user, 'role', '') == 'admin'):
            return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)

        base_dir = os.path.dirname(os.path.abspath(__file__))
        data_dir = os.path.join(base_dir, 'data')
        csv_inpc = request.data.get('csv_inpc') or os.path.join(data_dir, 'inpc_2010_2025.csv')
        csv_tasas = request.data.get('csv_tasas') or os.path.join(data_dir, 'tasas_2021_2025.csv')
        start_year = int(request.data.get('start_year', 2010))
        end_year = int(request.data.get('end_year', timezone.now().year))
        creados_inpc = 0
        creados_tasa = 0

        def leer_csv_inpc(path):
            datos = []
            try:
                if path and os.path.exists(path):
                    with open(path, 'r', encoding='utf-8') as f:
                        lines = f.readlines()
                else:
                    lines = []
                for raw in lines:
                    line = raw.strip()
                    if not line or line.startswith('#'):
                        continue
                    parts = [p.strip() for p in line.split(',')]
                    if len(parts) != 3:
                        continue
                    anio = int(parts[0])
                    mes = int(parts[1])
                    valor = float(parts[2])
                    if start_year <= anio <= end_year:
                        datos.append((anio, mes, valor))
            except Exception:
                return []
            return datos

        def leer_csv_tasas(path):
            datos = []
            try:
                if path and os.path.exists(path):
                    with open(path, 'r', encoding='utf-8') as f:
                        lines = f.readlines()
                else:
                    lines = []
                for raw in lines:
                    line = raw.strip()
                    if not line or line.startswith('#'):
                        continue
                    parts = [p.strip() for p in line.split(',')]
                    if len(parts) != 4:
                        continue
                    anio = int(parts[0])
                    mes = int(parts[1])
                    tasa_m = float(parts[2])
                    tasa_a = float(parts[3])
                    if start_year <= anio <= end_year:
                        datos.append((anio, mes, tasa_m, tasa_a))
            except Exception:
                return []
            return datos

        registros_inpc = []
        registros_tasa = []
        # Archivos/texto subidos por el admin
        inpc_file = request.FILES.get('csv_inpc_file')
        tasas_file = request.FILES.get('csv_tasas_file')
        inpc_text = request.data.get('csv_inpc_text', '') or ''
        tasas_text = request.data.get('csv_tasas_text', '') or ''

        def parse_lines_inpc(lines):
            parsed = []
            for raw in lines:
                line = raw.strip()
                if not line or line.startswith('#'):
                    continue
                parts = [p.strip() for p in line.split(',')]
                if len(parts) != 3:
                    continue
                anio = int(parts[0])
                mes = int(parts[1])
                valor = float(parts[2])
                if start_year <= anio <= end_year:
                    parsed.append((anio, mes, valor))
            return parsed

        def parse_lines_tasas(lines):
            parsed = []
            for raw in lines:
                line = raw.strip()
                if not line or line.startswith('#'):
                    continue
                parts = [p.strip() for p in line.split(',')]
                if len(parts) != 4:
                    continue
                anio = int(parts[0])
                mes = int(parts[1])
                tasa_m = float(parts[2])
                tasa_a = float(parts[3])
                if start_year <= anio <= end_year:
                    parsed.append((anio, mes, tasa_m, tasa_a))
            return parsed

        if inpc_file:
            try:
                content = inpc_file.read().decode('utf-8').splitlines()
                registros_inpc = parse_lines_inpc(content)
            except Exception:
                registros_inpc = []
        elif inpc_text:
            registros_inpc = parse_lines_inpc(inpc_text.splitlines())
        else:
            registros_inpc = leer_csv_inpc(csv_inpc)

        if tasas_file:
            try:
                content = tasas_file.read().decode('utf-8').splitlines()
                registros_tasa = parse_lines_tasas(content)
            except Exception:
                registros_tasa = []
        elif tasas_text:
            registros_tasa = parse_lines_tasas(tasas_text.splitlines())
        else:
            registros_tasa = leer_csv_tasas(csv_tasas)

        with transaction.atomic():
            for anio, mes, valor in registros_inpc:
                obj, created = INPCMensual.objects.get_or_create(
                    anio=anio, mes=mes,
                    defaults={
                        'valor': valor,
                        'fecha_publicacion': timezone.datetime(anio, mes, 25).date()
                    }
                )
                if not created:
                    obj.valor = valor
                    obj.save(update_fields=['valor'])
                else:
                    creados_inpc += 1

            for anio, mes, tasa_m, tasa_a in registros_tasa:
                obj, created = TasaRecargo.objects.get_or_create(
                    anio=anio, mes=mes, tipo='ordinario',
                    defaults={
                        'tasa_mensual': tasa_m,
                        'tasa_anual': tasa_a,
                        'fecha_publicacion': timezone.datetime(anio, mes, 10).date()
                    }
                )
                if not created:
                    obj.tasa_mensual = tasa_m
                    obj.tasa_anual = tasa_a
                    obj.save(update_fields=['tasa_mensual', 'tasa_anual'])
                else:
                    creados_tasa += 1

        faltantes = []
        for y in range(start_year, end_year + 1):
            for m in range(1, 13):
                if not INPCMensual.objects.filter(anio=y, mes=m).exists():
                    faltantes.append({'anio': y, 'mes': m})

        return Response({
            'inpc_creados': creados_inpc,
            'tasas_creadas': creados_tasa,
            'inpc_total': INPCMensual.objects.count(),
            'tasas_total': TasaRecargo.objects.count(),
            'faltantes_inpc': faltantes
        }, status=status.HTTP_200_OK)
    except (ProgrammingError, OperationalError):
        return Response({'error': 'Error de base de datos al actualizar datos'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def registrar_tramite_usuario(request):
    try:
        tipo = request.data.get('tipo')
        clave = request.data.get('clave_catastral')
        numero = request.data.get('numero_licencia')
        if tipo not in ['predial', 'licencia', 'basura', 'otros']:
            return Response({'error': 'Tipo de trámite inválido'}, status=status.HTTP_400_BAD_REQUEST)
        if tipo == 'predial' and not clave:
            return Response({'error': 'Se requiere clave_catastral'}, status=status.HTTP_400_BAD_REQUEST)
        if tipo == 'licencia' and not numero:
            return Response({'error': 'Se requiere numero_licencia'}, status=status.HTTP_400_BAD_REQUEST)

        tramite = TramiteUsuario.objects.create(
            user=request.user,
            tipo=tipo,
            clave_catastral=clave,
            numero_licencia=numero,
            estado='iniciado'
        )
        return Response({'id': tramite.id, 'tipo': tramite.tipo, 'fecha_creacion': tramite.fecha_creacion.isoformat()},
                        status=status.HTTP_201_CREATED)
    except (ProgrammingError, OperationalError):
        return Response({'error': 'Error de base de datos al registrar trámite'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def obtener_datos_impresion(request, pase_caja_id):
    """
    Obtiene los datos necesarios para imprimir un pase de caja
    """
    try:
        pase_caja = PaseCaja.objects.get(id=pase_caja_id, contribuyente=request.user)

        # Obtener detalles
        detalles = []
        for detalle in pase_caja.detalles.all():
            detalles.append({
                'descripcion': detalle.descripcion,
                'cantidad': float(detalle.cantidad),
                'precio_unitario': float(detalle.precio_unitario),
                'importe': float(detalle.importe)
            })

        # Obtener información del contribuyente
        try:
            perfil = ContribuyentePerfil.objects.get(user=request.user)
            nombre_contribuyente = perfil.full_name
            direccion_contribuyente = perfil.direccion
        except ContribuyentePerfil.DoesNotExist:
            nombre_contribuyente = request.user.email
            direccion_contribuyente = 'Dirección no registrada'

        # Generar referencias de pago para QR y barras
        firma = generar_firma_hmac(f"{pase_caja.serie}|{pase_caja.folio}")
        url_qr = f"{MUNICIPIO.get('url_portal', '').rstrip('/')}/api/adeudos/verificar/pase/?serie={pase_caja.serie}&folio={pase_caja.folio}&sig={firma}"
        codigo_qr = generar_codigo_qr_base64(url_qr)
        referencia_pago = f"PASE-{pase_caja.serie}-{pase_caja.folio}|{pase_caja.clave_catastral or pase_caja.numero_licencia}|{float(pase_caja.total_a_pagar):.2f}"
        codigo_barras = generar_codigo_barras_base64(referencia_pago)

        datos_impresion = {
            'serie': pase_caja.serie,
            'folio': pase_caja.folio,
            'fecha_generacion': pase_caja.fecha_generacion.isoformat(),
            'fecha_vencimiento': pase_caja.fecha_vencimiento.isoformat(),
            'nombre_contribuyente': nombre_contribuyente,
            'direccion_contribuyente': direccion_contribuyente,
            'clave_catastral': pase_caja.clave_catastral or '',
            'numero_licencia': pase_caja.numero_licencia or '',
            'total_a_pagar': float(pase_caja.total_a_pagar),
            'detalles': detalles,
            'tipo_documento': pase_caja.tipo_documento,
            'estatus': pase_caja.estatus,
            'codigo_qr': codigo_qr,
            'codigo_barras': codigo_barras
        }

        return Response(datos_impresion)

    except PaseCaja.DoesNotExist:
        return Response({'error': 'Pase de caja no encontrado'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': f'Error al obtener datos de impresión: {str(e)}'},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def verificar_pase(request):
    try:
        serie = (request.GET.get('serie') or '').strip()[:10]
        folio = (request.GET.get('folio') or '').strip()[:20]
        sig = (request.GET.get('sig') or '').strip()
        if not serie or not folio:
            return Response({'valido': False, 'error': 'Parámetros incompletos'}, status=status.HTTP_400_BAD_REQUEST)

        pase = PaseCaja.objects.filter(serie=serie, folio=folio).first()
        if not pase:
            return Response({'valido': False, 'mensaje': 'Pase no encontrado'}, status=status.HTTP_404_NOT_FOUND)

        valido = pase.estatus in ['activo', 'pagado']
        if sig:
            esperado = generar_firma_hmac(f"{pase.serie}|{pase.folio}")
            if not esperado or sig != esperado:
                return Response({'valido': False, 'error': 'Firma inválida'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({
            'valido': valido,
            'serie': pase.serie,
            'folio': pase.folio,
            'estatus': pase.estatus,
            'clave_catastral': pase.clave_catastral,
            'numero_licencia': pase.numero_licencia,
            'total_a_pagar': float(pase.total_a_pagar),
            'fecha_generacion': pase.fecha_generacion.isoformat(),
            'fecha_vencimiento': pase.fecha_vencimiento.isoformat()
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'valido': False, 'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)