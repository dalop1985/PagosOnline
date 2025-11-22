from django.contrib import admin
from django.utils.html import format_html
from .models import LogError


@admin.register(LogError)
class LogErrorAdmin(admin.ModelAdmin):
    """
    Panel de administración para logs de errores
    """
    list_display = [
        'timestamp',
        'nivel',
        'modulo_resumido',
        'mensaje_resumido',
        'visto_admin',
        'resuelto',
        'accion_rapida'
    ]

    list_filter = [
        'nivel',
        'visto_admin',
        'resuelto',
        'timestamp',
        'modulo'
    ]

    search_fields = [
        'mensaje',
        'detalle',
        'modulo',
        'direccion_ip'
    ]

    readonly_fields = [
        'timestamp',
        'nivel',
        'modulo',
        'codigo_error',
        'mensaje',
        'detalle',
        'url',
        'metodo_http',
        'direccion_ip',
        'contexto'
    ]

    ordering = ['-timestamp']

    # Acciones personalizadas
    actions = ['marcar_como_visto', 'marcar_como_resuelto', 'limpiar_registros_antiguos']

    def get_list_display_links(self, request, list_display):
        return (None,)  # No permitir ediciones directas en la lista

    def modulo_resumido(self, obj):
        """Muestra el módulo resumido en la lista"""
        if obj.modulo:
            return obj.modulo[:50] + '...' if len(obj.modulo) > 50 else obj.modulo
        return '-'

    modulo_resumido.short_description = 'Módulo'
    modulo_resumido.admin_order_field = 'modulo'

    def mensaje_resumido(self, obj):
        """Muestra el mensaje resumido en la lista"""
        return obj.mensaje[:100] + '...' if len(obj.mensaje) > 100 else obj.mensaje

    mensaje_resumido.short_description = 'Mensaje'
    mensaje_resumido.admin_order_field = 'mensaje'

    def accion_rapida(self, obj):
        """Botones de acción rápida en la lista"""
        return format_html(
            '<a href="{}" class="button">Ver Detalles</a>',
            f"../logs/logerror/{obj.id}/change/"
        )

    accion_rapida.short_description = 'Acción'

    # Acciones personalizadas
    def marcar_como_visto(self, request, queryset):
        """Acción para marcar logs como vistos"""
        actualizados = queryset.update(visto_admin=True)
        self.message_user(request, f'{actualizados} registros marcados como vistos.')

    marcar_como_visto.short_description = "Marcar como vistos"

    def marcar_como_resuelto(self, request, queryset):
        """Acción para marcar logs como resueltos"""
        actualizados = queryset.update(resuelto=True, visto_admin=True)
        self.message_user(request, f'{actualizados} registros marcados como resueltos.')

    marcar_como_resuelto.short_description = "Marcar como resueltos"

    def limpiar_registros_antiguos(self, request, queryset):
        """Acción para limpiar logs antiguos (más de 30 días)"""
        from django.utils import timezone
        from datetime import timedelta
        hace_30_dias = timezone.now() - timedelta(days=30)
        eliminados = queryset.filter(timestamp__lt=hace_30_dias).delete()[0]
        self.message_user(request, f'{eliminados} registros antiguos eliminados.')

    limpiar_registros_antiguos.short_description = "Limpiar registros > 30 días"

    # Configuración de visualización
    def has_add_permission(self, request):
        """Deshabilitar la creación manual de logs"""
        return False

    def changeform_view(self, request, object_id=None, form_url='', extra_context=None):
        """Configurar vista de detalle"""
        extra_context = extra_context or {}
        extra_context['show_save_and_continue'] = False
        extra_context['show_save'] = False
        return super().changeform_view(request, object_id, extra_context=extra_context)