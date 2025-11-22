from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('bienvenida', '0002_create_tramitemunicipio_if_missing'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
IF COL_LENGTH('dbo.bienvenida_estadisticamunicipio', 'icono') IS NULL
BEGIN
    ALTER TABLE [dbo].[bienvenida_estadisticamunicipio]
        ADD [icono] NVARCHAR(50) NOT NULL CONSTRAINT DF_bienvenida_est_icono DEFAULT 'BarChart3';
END

IF COL_LENGTH('dbo.bienvenida_estadisticamunicipio', 'fecha_registro') IS NULL
BEGIN
    ALTER TABLE [dbo].[bienvenida_estadisticamunicipio]
        ADD [fecha_registro] DATETIME2 NOT NULL CONSTRAINT DF_bienvenida_est_reg DEFAULT SYSUTCDATETIME();
END

IF COL_LENGTH('dbo.bienvenida_estadisticamunicipio', 'fecha_actualizacion') IS NULL
BEGIN
    ALTER TABLE [dbo].[bienvenida_estadisticamunicipio]
        ADD [fecha_actualizacion] DATETIME2 NOT NULL CONSTRAINT DF_bienvenida_est_act DEFAULT SYSUTCDATETIME();
END
""",
            reverse_sql=r"""
-- No reverse; keep columns
""",
        ),
    ]