from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from django.db.models import Q
from .models import Anuncio


@api_view(['GET'])
@permission_classes([AllowAny])
def anuncios_activos(request):
    """
    Obtiene anuncios activos
    """
    try:
        anuncios = Anuncio.objects.filter(
            estado='activo',
            fecha_vencimiento__gt=timezone.now()
        ).order_by('-fecha_publicacion')

        resultado = []
        for anuncio in anuncios:
            resultado.append({
                'id': anuncio.id,
                'titulo': anuncio.titulo,
                'contenido': anuncio.contenido,
                'categoria': anuncio.categoria,
                'destacado': anuncio.destacado,
                'prioridad': anuncio.prioridad,
                'fecha_publicacion': anuncio.fecha_publicacion.isoformat(),
                'imagen': anuncio.imagen.url if anuncio.imagen else None,
                'url_enlace': anuncio.url_enlace,
                'tags': anuncio.tags.split(',') if anuncio.tags else []
            })

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener anuncios: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def anuncios_destacados(request):
    """
    Obtiene anuncios destacados
    """
    try:
        anuncios = Anuncio.objects.filter(
            estado='activo',
            destacado=True,
            fecha_vencimiento__gt=timezone.now()
        ).order_by('-prioridad', '-fecha_publicacion')

        resultado = []
        for anuncio in anuncios:
            resultado.append({
                'id': anuncio.id,
                'titulo': anuncio.titulo,
                'contenido': anuncio.contenido,
                'categoria': anuncio.categoria,
                'destacado': anuncio.destacado,
                'prioridad': anuncio.prioridad,
                'fecha_publicacion': anuncio.fecha_publicacion.isoformat(),
                'imagen': anuncio.imagen.url if anuncio.imagen else None,
                'url_enlace': anuncio.url_enlace,
            })

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener anuncios destacados: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def detalle_anuncio(request, anuncio_id):
    """
    Obtiene detalles de un anuncio específico
    """
    try:
        anuncio = Anuncio.objects.get(id=anuncio_id, estado='activo')

        if anuncio.fecha_vencimiento and anuncio.fecha_vencimiento < timezone.now():
            return Response(
                {'error': 'Anuncio vencido'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            'id': anuncio.id,
            'titulo': anuncio.titulo,
            'contenido': anuncio.contenido,
            'categoria': anuncio.categoria,
            'destacado': anuncio.destacado,
            'prioridad': anuncio.prioridad,
            'fecha_publicacion': anuncio.fecha_publicacion.isoformat(),
            'fecha_vencimiento': anuncio.fecha_vencimiento.isoformat() if anuncio.fecha_vencimiento else None,
            'imagen': anuncio.imagen.url if anuncio.imagen else None,
            'url_enlace': anuncio.url_enlace,
            'autor': anuncio.autor,
            'tags': anuncio.tags.split(',') if anuncio.tags else [],
        })
    except Anuncio.DoesNotExist:
        return Response(
            {'error': 'Anuncio no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Error al obtener anuncio: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def anuncios_por_categoria(request, categoria):
    """
    Obtiene anuncios por categoría
    """
    try:
        anuncios = Anuncio.objects.filter(
            estado='activo',
            categoria=categoria,
            fecha_vencimiento__gt=timezone.now()
        ).order_by('-fecha_publicacion')

        resultado = []
        for anuncio in anuncios:
            resultado.append({
                'id': anuncio.id,
                'titulo': anuncio.titulo,
                'contenido': anuncio.contenido,
                'categoria': anuncio.categoria,
                'destacado': anuncio.destacado,
                'prioridad': anuncio.prioridad,
                'fecha_publicacion': anuncio.fecha_publicacion.isoformat(),
                'imagen': anuncio.imagen.url if anuncio.imagen else None,
            })

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener anuncios por categoría: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def anuncios_por_tag(request, tag):
    """
    Obtiene anuncios por tag
    """
    try:
        anuncios = Anuncio.objects.filter(
            estado='activo',
            tags__icontains=tag,
            fecha_vencimiento__gt=timezone.now()
        ).order_by('-fecha_publicacion')

        resultado = []
        for anuncio in anuncios:
            resultado.append({
                'id': anuncio.id,
                'titulo': anuncio.titulo,
                'contenido': anuncio.contenido,
                'categoria': anuncio.categoria,
                'destacado': anuncio.destacado,
                'prioridad': anuncio.prioridad,
                'fecha_publicacion': anuncio.fecha_publicacion.isoformat(),
                'imagen': anuncio.imagen.url if anuncio.imagen else None,
            })

        return Response(resultado)
    except Exception as e:
        return Response(
            {'error': f'Error al obtener anuncios por tag: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )