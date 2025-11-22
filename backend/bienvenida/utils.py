from django.db import models
from .models import CategoriaTramite, Servicio, EstadisticaMunicipio
from configuracion.models import get_nombre_municipio  # Importamos la función


def get_datos_bienvenida():
    """
    Obtiene todos los trámites organizados por categorías y las estadísticas del municipio.
    Ahora usa el nombre del municipio desde la configuración dinámica.
    """
    # Obtener nombre del municipio
    nombre_municipio = get_nombre_municipio()

    # Obtener categorías con sus servicios
    categorias = CategoriaTramite.objects.filter(activo=True).prefetch_related(
        models.Prefetch('servicios', queryset=Servicio.objects.filter(activo=True))
    ).all()

    # Formatear trámites
    tramites_data = []
    for categoria in categorias:
        servicios = [
            {
                'nombre': servicio.nombre,
                'descripcion': servicio.descripcion,
                'icono': servicio.icono
            }
            for servicio in categoria.servicios.all()
        ]

        tramites_data.append({
            'categoria': categoria.nombre,
            'descripcion': categoria.descripcion or f"Todos los servicios de {categoria.nombre}",
            'servicios': servicios
        })

    # Obtener estadísticas
    estadisticas = EstadisticaMunicipio.objects.all()
    estadisticas_data = [
        {
            'numero': stat.numero,
            'etiqueta': stat.etiqueta,
            'descripcion': stat.descripcion or ""
        }
        for stat in estadisticas
    ]

    return {
        'tramites': tramites_data,
        'estadisticas': estadisticas_data,
        'nombre_municipio': nombre_municipio  # Incluimos el nombre en la respuesta
    }