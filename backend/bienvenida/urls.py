# backend/bienvenida/urls.py
from django.urls import path
from . import views

app_name = 'bienvenida'

urlpatterns = [
    path('tramites-estadisticas/', views.obtener_tramites_estadisticas, name='obtener_tramites_estadisticas'),
    path('configuracion/', views.obtener_configuracion_municipio, name='obtener_configuracion_municipio'),
    path('noticias/', views.obtener_noticias_destacadas, name='obtener_noticias_destacadas'),
    path('banners/', views.obtener_banners_activos, name='obtener_banners_activos'),
]