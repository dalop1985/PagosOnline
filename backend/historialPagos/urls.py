# backend/historialPagos/urls.py (COMPLETO - Corregido)
from django.urls import path
from . import views

app_name = 'historial_pagos'

urlpatterns = [
    # Historial de pagos con filtros y paginación
    path('historial/', views.historial_pagos, name='historial_pagos'),

    # Descargas de documentos
    path('<int:pago_id>/recibo/', views.descargar_recibo, name='descargar_recibo'),
    path('<int:pago_id>/factura/', views.descargar_factura, name='descargar_factura'),
    path('<int:pago_id>/xml/', views.descargar_xml, name='descargar_xml'),
    path('verificar/recibo/', views.verificar_recibo, name='verificar_recibo'),
]