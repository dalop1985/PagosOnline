# backend/adeudos/urls.py
from django.urls import path
from . import views

app_name = 'adeudos'

urlpatterns = [
    # Rutas para adeudos prediales
    path('buscar/predial/<str:clave_catastral>/', views.buscar_adeudo_predial, name='buscar_adeudo_predial'),
    path('calcular/predial/<str:clave_catastral>/', views.calcular_adeudo_predial, name='calcular_adeudo_predial'),
    path('periodos/<str:clave_catastral>/', views.obtener_periodos_disponibles, name='obtener_periodos_disponibles'),

    # Rutas para licencias de funcionamiento
    path('buscar/licencia/<str:numero_licencia>/', views.buscar_licencia, name='buscar_licencia'),

    # Generación de documentos
    path('documento/impuesto_predial/<str:clave_catastral>/', views.generar_documento_predial,
         name='generar_documento_predial'),
    path('impresion/<int:pase_caja_id>/', views.obtener_datos_impresion, name='obtener_datos_impresion'),
    path('verificar/pase/', views.verificar_pase, name='verificar_pase'),

    # Rutas generales
    path('buscar/', views.buscar_adeudo, name='buscar_adeudo'),
    path('calcular/', views.calcular_adeudo, name='calcular_adeudo'),
    path('schema-health/', views.schema_health, name='schema_health'),
    path('attach-demo/', views.attach_demo_to_user, name='attach_demo_to_user'),
    path('admin/actualizar-inpc-tasas/', views.actualizar_inpc_tasas_admin, name='actualizar_inpc_tasas_admin'),
    path('tramites/registrar/', views.registrar_tramite_usuario, name='registrar_tramite_usuario'),
]