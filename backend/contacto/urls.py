# backend/contacto/urls.py
from django.urls import path
from . import views

app_name = 'contacto'

urlpatterns = [
    path('enviar-mensaje/', views.enviar_mensaje_contacto, name='enviar_mensaje_contacto'),
    path('configuracion/', views.obtener_configuracion_contacto, name='obtener_configuracion_contacto'),
    path('departamentos/', views.obtener_departamentos_contacto, name='obtener_departamentos_contacto'),
    path('mensajes/', views.listar_mensajes_contacto, name='listar_mensajes_contacto'),
    path('mensajes/<int:mensaje_id>/', views.detalle_mensaje_contacto, name='detalle_mensaje_contacto'),
    path('mensajes/<int:mensaje_id>/responder/', views.responder_mensaje_contacto, name='responder_mensaje_contacto'),
    path('notificaciones/', views.obtener_notificaciones_usuario, name='obtener_notificaciones_usuario'),
]