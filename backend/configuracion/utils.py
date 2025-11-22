from django.db import models
from .models import ConfiguracionMunicipio

def get_datos_configuracion():
    """
    Obtiene la configuración general del municipio
    """
    return {
        'nombre_municipio': ConfiguracionMunicipio.objects.filter(
            clave='nombre_municipio', activo=True
        ).first().valor if ConfiguracionMunicipio.objects.filter(
            clave='nombre_municipio', activo=True
        ).exists() else "Municipio",
        'iniciales_municipio': ConfiguracionMunicipio.objects.filter(
            clave='iniciales_municipio', activo=True
        ).first().valor if ConfiguracionMunicipio.objects.filter(
            clave='iniciales_municipio', activo=True
        ).exists() else "MM",
        'correo_contacto': ConfiguracionMunicipio.objects.filter(
            clave='correo_contacto', activo=True
        ).first().valor if ConfiguracionMunicipio.objects.filter(
            clave='correo_contacto', activo=True
        ).exists() else "contacto@ayuntamiento.gob.mx",
        'telefono_contacto': ConfiguracionMunicipio.objects.filter(
            clave='telefono_contacto', activo=True
        ).first().valor if ConfiguracionMunicipio.objects.filter(
            clave='telefono_contacto', activo=True
        ).exists() else "(000) 000-0000",
        'direccion_palacio': ConfiguracionMunicipio.objects.filter(
            clave='direccion_palacio', activo=True
        ).first().valor if ConfiguracionMunicipio.objects.filter(
            clave='direccion_palacio', activo=True
        ).exists() else "Palacio Municipal, Calle Principal #000",
    }