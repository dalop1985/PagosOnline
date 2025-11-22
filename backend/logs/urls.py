# backend/logs/urls.py
from django.urls import path
from . import views

app_name = 'logs'

urlpatterns = [
    # Panel de administración de logs
    path('admin/', views.panel_admin_errores, name='panel_admin_errores'),
    path('admin/detalle/<int:error_id>/', views.detalle_error, name='detalle_error'),
    path('admin/exportar/', views.exportar_logs, name='exportar_logs'),

    # Endpoint para registrar errores desde frontend
    path('error/', views.registrar_error_frontend, name='registrar_error_frontend'),

    # API JSON para administrar errores desde frontend
    path('admin/errores/', views.errores_api, name='errores_api'),
    path('admin/estadisticas/', views.estadisticas_api, name='estadisticas_api'),
    path('admin/schema/', views.schema_health, name='schema_health'),
    path('admin/errores/<int:error_id>/toggle-visto/', views.toggle_visto_api, name='toggle_visto_api'),
    path('admin/errores/<int:error_id>/toggle-resuelto/', views.toggle_resuelto_api, name='toggle_resuelto_api'),
    path('admin/notificaciones/', views.notificaciones_admin, name='notificaciones_admin'),
]