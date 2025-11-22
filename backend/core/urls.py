# backend/core/urls.py (COMPLETO - Corregido)
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/anuncios/', include('anuncios.urls')),
    path('api/contacto/', include('contacto.urls')),
    path('api/adeudos/', include('adeudos.urls')),
    path('api/pagos/', include('historialPagos.urls')),
    path('api/bienvenida/', include('bienvenida.urls')),
    path('api/config/', include('configuracion.urls')),
    path('api/logs/', include('logs.urls')),
]

# Handlers de errores personalizados
handler404 = 'logs.views.error_404'
handler500 = 'logs.views.error_500'
handler403 = 'logs.views.error_403'
handler400 = 'logs.views.error_400'