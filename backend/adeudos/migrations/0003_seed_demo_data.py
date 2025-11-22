from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('adeudos', '0002_create_tables_if_missing'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
BEGIN TRY
    -- Semilla para Adeudo Predial de ejemplo
    IF NOT EXISTS (SELECT 1 FROM [dbo].[adeudos_adeudopredial] WHERE [clave_catastral] = N'90201200891401010')
    BEGIN
        INSERT INTO [dbo].[adeudos_adeudopredial] (
            [clave_catastral], [contribuyente_id], [nombre_contribuyente], [direccion_inmueble],
            [valor_catastral], [anio_inicio], [anio_fin], [estatus], [porcentaje_actualizacion], [porcentaje_recargos]
        ) VALUES (
            N'90201200891401010', NULL, N'Juan Pérez', N'Calle Falsa 123, Colonia Centro',
            150000.00, 2021, 2025, N'activo', 0.00, 0.00
        );
    END

    -- Semilla para Licencia de ejemplo
    IF NOT EXISTS (SELECT 1 FROM [dbo].[adeudos_licenciafuncionamiento] WHERE [numero_licencia] = N'LIC20240001')
    BEGIN
        INSERT INTO [dbo].[adeudos_licenciafuncionamiento] (
            [numero_licencia], [contribuyente_id], [nombre_razon_social], [giro_comercial],
            [direccion_establecimiento], [actividad_principal], [fecha_expedicion], [fecha_vencimiento],
            [estatus], [monto_licencia], [observaciones]
        ) VALUES (
            N'LIC20240001', NULL, N'Comercial ABC S.A. de C.V.', N'Abarrotes',
            N'Av. Principal 45, Local 2', N'Comercio al por menor', CONVERT(date, '2024-01-15'), CONVERT(date, '2025-01-15'),
            N'activa', 1200.00, N''
        );
    END
END TRY
BEGIN CATCH
END CATCH
            """,
            reverse_sql=r"""
-- No reverse; mantener datos de prueba
            """,
        ),
    ]