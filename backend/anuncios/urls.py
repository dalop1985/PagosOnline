# backend/anuncios/urls.py
from django.urls import path
from . import views

app_name = 'anuncios'

urlpatterns = [
    path('activos/', views.anuncios_activos, name='anuncios_activos'),
    path('destacados/', views.anuncios_destacados, name='anuncios_destacados'),
    path('<int:anuncio_id>/', views.detalle_anuncio, name='detalle_anuncio'),
    path('categoria/<str:categoria>/', views.anuncios_por_categoria, name='anuncios_por_categoria'),
    path('tags/<str:tag>/', views.anuncios_por_tag, name='anuncios_por_tag'),
]