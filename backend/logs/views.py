from django.shortcuts import render, redirect
from django.http import HttpResponse, JsonResponse
from django.contrib.auth.decorators import login_required, user_passes_test
from django.utils import timezone
from django.db.models import Count, Q
from django.core.paginator import Paginator
from django.contrib import messages
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from .models import LogError
from .utils import verificar_conexion_base_datos, obtener_estadisticas_errores
import logging
import traceback
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


def es_administrador(user):
    """Verifica si el usuario es administrador"""
    return user.is_authenticated and (user.is_superuser or (hasattr(user, 'role') and user.role == 'admin'))


@login_required
@user_passes_test(es_administrador)
def panel_admin_errores(request):
    """Panel de administración para ver y gestionar errores"""
    # Obtener parámetros de filtrado
    nivel = request.GET.get('nivel', '')
    modulo = request.GET.get('modulo', '')
    resuelto = request.GET.get('resuelto', '')
    visto = request.GET.get('visto', '')
    fecha_inicio = request.GET.get('fecha_inicio', '')
    fecha_fin = request.GET.get('fecha_fin', '')

    # Obtener queryset base
    errores = LogError.objects.all()

    # Aplicar filtros
    if nivel:
        errores = errores.filter(nivel=nivel)
    if modulo:
        errores = errores.filter(modulo__icontains=modulo)
    if resuelto == 'si':
        errores = errores.filter(resuelto=True)
    elif resuelto == 'no':
        errores = errores.filter(resuelto=False)
    if visto == 'si':
        errores = errores.filter(visto_admin=True)
    elif visto == 'no':
        errores = errores.filter(visto_admin=False)
    if fecha_inicio:
        try:
            fecha_inicio_dt = datetime.strptime(fecha_inicio, '%Y-%m-%d')
            errores = errores.filter(timestamp__date__gte=fecha_inicio_dt)
        except ValueError:
            pass
    if fecha_fin:
        try:
            fecha_fin_dt = datetime.strptime(fecha_fin, '%Y-%m-%d')
            errores = errores.filter(timestamp__date__lte=fecha_fin_dt)
        except ValueError:
            pass

    # Estadísticas
    total_errores = errores.count()
    errores_no_vistos = errores.filter(visto_admin=False).count()
    errores_no_resueltos = errores.filter(resuelto=False).count()

    # Estadísticas por nivel
    estadisticas_nivel = errores.values('nivel').annotate(
        total=Count('id')
    ).order_by('-total')

    # Estadísticas por módulo (top 5)
    estadisticas_modulo = errores.values('modulo').annotate(
        total=Count('id')
    ).order_by('-total')[:5]

    # Paginación
    paginator = Paginator(errores.order_by('-timestamp'), 20)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    # Acciones masivas
    if request.method == 'POST':
        if 'marcar_vistos' in request.POST:
            ids = request.POST.getlist('errores_seleccionados')
            LogError.objects.filter(id__in=ids).update(visto_admin=True)
            messages.success(request, f'{len(ids)} errores marcados como vistos.')
            return redirect('panel_admin_errores')

        elif 'marcar_resueltos' in request.POST:
            ids = request.POST.getlist('errores_seleccionados')
            LogError.objects.filter(id__in=ids).update(resuelto=True, visto_admin=True)
            messages.success(request, f'{len(ids)} errores marcados como resueltos.')
            return redirect('panel_admin_errores')

        elif 'eliminar_seleccionados' in request.POST:
            ids = request.POST.getlist('errores_seleccionados')
            eliminados, _ = LogError.objects.filter(id__in=ids).delete()
            messages.success(request, f'{eliminados} errores eliminados.')
            return redirect('panel_admin_errores')

    context = {
        'page_obj': page_obj,
        'total_errores': total_errores,
        'errores_no_vistos': errores_no_vistos,
        'errores_no_resueltos': errores_no_resueltos,
        'estadisticas_nivel': estadisticas_nivel,
        'estadisticas_modulo': estadisticas_modulo,
        'filtros_aplicados': {
            'nivel': nivel,
            'modulo': modulo,
            'resuelto': resuelto,
            'visto': visto,
            'fecha_inicio': fecha_inicio,
            'fecha_fin': fecha_fin,
        },
        'niveles': LogError.NIVELES,
    }

    return render(request, 'logs/panel_admin.html', context)


@login_required
@user_passes_test(es_administrador)
def detalle_error(request, error_id):
    """Muestra el detalle completo de un error específico"""
    try:
        error = LogError.objects.get(id=error_id)

        # Marcar como visto si no lo estaba
        if not error.visto_admin:
            error.visto_admin = True
            error.save()

        context = {
            'error': error,
        }
        return render(request, 'logs/detalle_error.html', context)
    except LogError.DoesNotExist:
        context = {
            'titulo': 'Error no encontrado',
            'mensaje_principal': 'El registro de error que buscas no existe.',
            'mensaje_secundario': 'Puede que haya sido eliminado o el ID sea incorrecto.',
            'imagen_error': '/static/images/errores/404-error.png',
            'boton_texto': 'Volver al Panel',
            'boton_url': '/logs/admin/',
            'codigo_error': 404,
        }
        return render(request, 'logs/error_base.html', context, status=404)


@login_required
@user_passes_test(es_administrador)
def exportar_logs(request):
    """Exporta logs a CSV"""
    from django.http import HttpResponse
    import csv

    # Filtrar logs según parámetros
    nivel = request.GET.get('nivel', '')
    modulo = request.GET.get('modulo', '')
    resuelto = request.GET.get('resuelto', '')
    visto = request.GET.get('visto', '')

    logs = LogError.objects.all()

    if nivel:
        logs = logs.filter(nivel=nivel)
    if modulo:
        logs = logs.filter(modulo__icontains=modulo)
    if resuelto == 'si':
        logs = logs.filter(resuelto=True)
    elif resuelto == 'no':
        logs = logs.filter(resuelto=False)
    if visto == 'si':
        logs = logs.filter(visto_admin=True)
    elif visto == 'no':
        logs = logs.filter(visto_admin=False)

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="logs_errores.csv"'

    writer = csv.writer(response)
    writer.writerow(
        ['Timestamp', 'Nivel', 'Módulo', 'Mensaje', 'Detalle', 'URL', 'Método HTTP', 'IP', 'Visto', 'Resuelto'])

    for log in logs:
        writer.writerow([
            log.timestamp,
            log.nivel,
            log.modulo,
            log.mensaje,
            log.detalle,
            log.url,
            log.metodo_http,
            log.direccion_ip,
            log.visto_admin,
            log.resuelto
        ])

    return response


def error_404(request, exception=None):
    """Vista personalizada para error 404 (Página no encontrada)"""
    context = {
        'titulo': 'Página no encontrada',
        'mensaje_principal': 'Lo sentimos, la página que buscas no existe.',
        'mensaje_secundario': 'Puede que haya sido movida, eliminada o el enlace esté mal escrito.',
        'imagen_error': '/static/images/errores/404-error.png',
        'boton_texto': 'Volver al Inicio',
        'boton_url': '/',
        'codigo_error': 404,
    }
    return render(request, 'logs/error_base.html', context, status=404)


def error_500(request, exception=None):
    """Vista personalizada para error 500 (Error interno del servidor)"""
    context = {
        'titulo': 'Error en el servidor',
        'mensaje_principal': 'Lo sentimos, estamos experimentando problemas técnicos.',
        'mensaje_secundario': 'Nuestro equipo ha sido notificado y está trabajando para resolverlo lo antes posible.',
        'imagen_error': '/static/images/errores/500-error.png',
        'boton_texto': 'Intentar de nuevo',
        'boton_url': 'javascript:location.reload();',
        'codigo_error': 500,
    }
    return render(request, 'logs/error_base.html', context, status=500)


def error_403(request, exception=None):
    """Vista personalizada para error 403 (Acceso denegado)"""
    context = {
        'titulo': 'Acceso denegado',
        'mensaje_principal': 'No tienes permiso para acceder a esta página.',
        'mensaje_secundario': 'Si crees que esto es un error, contacta al administrador del sistema.',
        'imagen_error': '/static/images/errores/403-error.png',
        'boton_texto': 'Volver al Inicio',
        'boton_url': '/',
        'codigo_error': 403,
    }
    return render(request, 'logs/error_base.html', context, status=403)


def error_400(request, exception=None):
    """Vista personalizada para error 400 (Solicitud incorrecta)"""
    context = {
        'titulo': 'Solicitud incorrecta',
        'mensaje_principal': 'Tu solicitud no pudo ser procesada.',
        'mensaje_secundario': 'Puede que los datos enviados sean inválidos o estén incompletos.',
        'imagen_error': '/static/images/errores/400-error.png',
        'boton_texto': 'Volver atrás',
        'boton_url': 'javascript:history.back();',
        'codigo_error': 400,
    }
    return render(request, 'logs/error_base.html', context, status=400)


def error_conexion_db(request):
    """Vista especial para errores de conexión a base de datos"""
    context = {
        'titulo': 'Problemas de conexión',
        'mensaje_principal': 'No podemos conectarnos a nuestra base de datos.',
        'mensaje_secundario': 'Estamos experimentando problemas técnicos temporales. Por favor intenta nuevamente en unos minutos.',
        'imagen_error': '/static/images/errores/db-error.png',
        'boton_texto': 'Intentar de nuevo',
        'boton_url': 'javascript:location.reload();',
        'codigo_error': 'DB_CONN',
    }
    return render(request, 'logs/error_base.html', context, status=503)


@api_view(['POST'])
@permission_classes([AllowAny])
def registrar_error_frontend(request):
    """Endpoint para que el frontend registre errores"""
    try:
        error_data = request.data
        mensaje = error_data.get('mensaje') or error_data.get('error') or 'Error no especificado'
        detalle = error_data.get('detalle') or error_data.get('stack') or ''
        modulo = error_data.get('modulo', 'frontend')
        contexto = error_data.get('contexto', {})
        url = error_data.get('url', '')
        LogError.objects.create(
            nivel='ERROR',
            modulo=modulo,
            mensaje=mensaje,
            detalle=detalle,
            url=url,
            metodo_http='FRONTEND',
            direccion_ip=request.META.get('REMOTE_ADDR', ''),
            contexto=contexto,
            usuario=request.user if request.user.is_authenticated else None
        )
        return JsonResponse({'status': 'ok'}, status=200)
    except Exception as e:
        logger.error(f"Error al registrar error frontend: {str(e)}")
        return JsonResponse({'status': 'error', 'message': str(e)}, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def errores_api(request):
    if not es_administrador(request.user):
        return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)

    nivel = request.GET.get('nivel', '')
    modulo = request.GET.get('modulo', '')
    resuelto = request.GET.get('resuelto', '')
    visto = request.GET.get('visto', '')
    fecha_inicio = request.GET.get('fecha_inicio', '')
    fecha_fin = request.GET.get('fecha_fin', '')

    qs = LogError.objects.all()
    if nivel:
        qs = qs.filter(nivel=nivel)
    if modulo:
        qs = qs.filter(modulo__icontains=modulo)
    if resuelto == 'si':
        qs = qs.filter(resuelto=True)
    elif resuelto == 'no':
        qs = qs.filter(resuelto=False)
    if visto == 'si':
        qs = qs.filter(visto_admin=True)
    elif visto == 'no':
        qs = qs.filter(visto_admin=False)
    if fecha_inicio:
        try:
            fi = datetime.strptime(fecha_inicio, '%Y-%m-%d')
            qs = qs.filter(timestamp__date__gte=fi)
        except ValueError:
            pass
    if fecha_fin:
        try:
            ff = datetime.strptime(fecha_fin, '%Y-%m-%d')
            qs = qs.filter(timestamp__date__lte=ff)
        except ValueError:
            pass

    qs = qs.order_by('-timestamp')
    try:
        page = int(request.GET.get('page', 1))
    except ValueError:
        page = 1
    try:
        page_size = int(request.GET.get('page_size', 20))
    except ValueError:
        page_size = 20
    if page_size <= 0:
        page_size = 20

    paginator = Paginator(qs, page_size)
    page_obj = paginator.get_page(page)

    results = []
    for e in page_obj.object_list:
        results.append({
            'id': e.id,
            'timestamp': e.timestamp.isoformat(),
            'nivel': e.nivel,
            'modulo': e.modulo or '',
            'codigo_error': e.codigo_error,
            'mensaje': e.mensaje,
            'detalle': e.detalle or '',
            'url': e.url or '',
            'metodo_http': e.metodo_http or '',
            'visto_admin': e.visto_admin,
            'resuelto': e.resuelto,
            'usuario': ({'email': e.usuario.email} if e.usuario and hasattr(e.usuario, 'email') else None),
        })

    return Response({
        'results': results,
        'page': page_obj.number,
        'page_size': page_size,
        'total': paginator.count,
        'total_pages': paginator.num_pages,
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def estadisticas_api(request):
    if not es_administrador(request.user):
        return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)
    stats = obtener_estadisticas_errores()
    return Response(stats, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notificaciones_admin(request):
    if not es_administrador(request.user):
        return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)
    try:
        ahora = timezone.now()
        hace_24h = ahora - timedelta(hours=24)

        errores_no_vistos = LogError.objects.filter(visto_admin=False).count()
        errores_no_resueltos = LogError.objects.filter(resuelto=False).count()
        errores_hoy = LogError.objects.filter(timestamp__gte=hace_24h).count()
        ultimo_error = LogError.objects.order_by('-timestamp').first()

        top_modulo = None
        try:
            top_modulo = LogError.objects.values('modulo').annotate(total=Count('id')).order_by('-total').first()
        except Exception:
            top_modulo = None

        notificaciones = []

        if errores_no_vistos > 0:
            notificaciones.append({
                'id': f'logs-novistos-{int(ahora.timestamp())}',
                'tipo': 'warning',
                'titulo': 'Errores no vistos',
                'mensaje': f'Tienes {errores_no_vistos} errores nuevos sin revisar.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        if errores_no_resueltos > 0:
            notificaciones.append({
                'id': f'logs-pendientes-{int(ahora.timestamp())}',
                'tipo': 'error',
                'titulo': 'Errores pendientes de resolución',
                'mensaje': f'Hay {errores_no_resueltos} errores que siguen sin resolverse.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        if errores_hoy > 0:
            notificaciones.append({
                'id': f'logs-hoy-{int(ahora.timestamp())}',
                'tipo': 'info',
                'titulo': 'Nuevos errores registrados hoy',
                'mensaje': f'Se registraron {errores_hoy} errores en las últimas 24 horas.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        if ultimo_error:
            resumen = ultimo_error.mensaje or 'Error reciente'
            notificaciones.append({
                'id': f'log-{ultimo_error.id}',
                'tipo': 'error' if ultimo_error.nivel == 'ERROR' else 'warning',
                'titulo': 'Último error registrado',
                'mensaje': f'{resumen} (módulo: {ultimo_error.modulo or "general"})',
                'fecha': ultimo_error.timestamp.isoformat(),
                'leida': False
            })

        db_ok = verificar_conexion_base_datos()
        if not db_ok:
            notificaciones.append({
                'id': f'db-conn-{int(ahora.timestamp())}',
                'tipo': 'error',
                'titulo': 'Problemas de conexión a la base de datos',
                'mensaje': 'Se detectaron problemas para conectar con la base de datos. Verifica el servicio.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        if top_modulo and top_modulo.get('modulo'):
            notificaciones.append({
                'id': f'top-mod-{int(ahora.timestamp())}',
                'tipo': 'info',
                'titulo': 'Módulo con más errores',
                'mensaje': f'El módulo "{top_modulo["modulo"]}" acumula {top_modulo["total"]} errores.',
                'fecha': ahora.isoformat(),
                'leida': False
            })

        return Response({'notificaciones': notificaciones}, status=status.HTTP_200_OK)
    except Exception as e:
        logger.error(f"Error en notificaciones_admin: {str(e)}", exc_info=True)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def schema_health(request):
    if not es_administrador(request.user):
        return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)
    try:
        from django.db import connection
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = %s AND TABLE_SCHEMA = %s",
                ['logs_logerror', 'dbo']
            )
            columnas = [row[0] for row in cursor.fetchall()]
        return Response({
            'tabla': 'dbo.logs_logerror',
            'columnas': columnas,
            'tiene_contexto': ('contexto' in columnas),
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_visto_api(request, error_id):
    if not es_administrador(request.user):
        return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)
    try:
        e = LogError.objects.get(id=error_id)
        e.visto_admin = not e.visto_admin
        e.save()
        return Response({'id': e.id, 'visto_admin': e.visto_admin}, status=status.HTTP_200_OK)
    except LogError.DoesNotExist:
        return Response({'detail': 'No encontrado'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_resuelto_api(request, error_id):
    if not es_administrador(request.user):
        return Response({'detail': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)
    try:
        e = LogError.objects.get(id=error_id)
        e.resuelto = not e.resuelto
        e.visto_admin = True
        e.save()
        return Response({'id': e.id, 'resuelto': e.resuelto, 'visto_admin': e.visto_admin}, status=status.HTTP_200_OK)
    except LogError.DoesNotExist:
        return Response({'detail': 'No encontrado'}, status=status.HTTP_404_NOT_FOUND)