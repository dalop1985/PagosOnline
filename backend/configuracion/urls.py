# backend/configuracion/urls.py
from django.urls import path
from . import views

app_name = 'configuracion'

urlpatterns = [
    path('municipio/', views.obtener_configuracion_municipio, name='obtener_configuracion_municipio'),
    path('parametros/', views.obtener_parametros_sistema, name='obtener_parametros_sistema'),
    path('notificaciones/', views.obtener_configuracion_notificaciones, name='obtener_configuracion_notificaciones'),
    path('actualizar/', views.actualizar_configuracion, name='actualizar_configuracion'),
]