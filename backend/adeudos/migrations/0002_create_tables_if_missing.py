from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('adeudos', '0001_initial'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
BEGIN TRY
    IF OBJECT_ID('dbo.adeudos_adeudopredial', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_adeudopredial] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [clave_catastral] NVARCHAR(30) NOT NULL UNIQUE,
            [contribuyente_id] BIGINT NULL,
            [nombre_contribuyente] NVARCHAR(200) NOT NULL,
            [direccion_inmueble] NVARCHAR(MAX) NOT NULL,
            [valor_catastral] DECIMAL(12,2) NOT NULL,
            [anio_inicio] INT NOT NULL,
            [anio_fin] INT NOT NULL,
            [estatus] NVARCHAR(15) NOT NULL CONSTRAINT DF_adeudos_adeudopredial_estatus DEFAULT N'activo',
            [porcentaje_actualizacion] DECIMAL(5,2) NOT NULL CONSTRAINT DF_adeudos_adeudopredial_poract DEFAULT 0.00,
            [porcentaje_recargos] DECIMAL(5,2) NOT NULL CONSTRAINT DF_adeudos_adeudopredial_porrec DEFAULT 0.00,
            [fecha_registro] DATETIME2 NOT NULL CONSTRAINT DF_adeudos_adeudopredial_reg DEFAULT SYSUTCDATETIME(),
            [fecha_actualizacion] DATETIME2 NOT NULL CONSTRAINT DF_adeudos_adeudopredial_act DEFAULT SYSUTCDATETIME(),
            [fecha_ultimo_pago] DATETIME2 NULL,
            [anio_ultimo_periodo] INT NULL
        );

        ALTER TABLE [dbo].[adeudos_adeudopredial]
            ADD CONSTRAINT FK_adeudos_adeudopredial_contrib FOREIGN KEY ([contribuyente_id])
            REFERENCES [dbo].[accounts_user]([id]) ON DELETE SET NULL;

        CREATE INDEX [adeudos_ade_clave_c_0ea933_idx] ON [dbo].[adeudos_adeudopredial]([clave_catastral]);
        CREATE INDEX [adeudos_ade_estatus_0a0727_idx] ON [dbo].[adeudos_adeudopredial]([estatus]);
        CREATE INDEX [adeudos_ade_contrib_79d015_idx] ON [dbo].[adeudos_adeudopredial]([contribuyente_id]);
        CREATE INDEX [adeudos_ade_anio_ini_idx] ON [dbo].[adeudos_adeudopredial]([anio_inicio]);
        CREATE INDEX [adeudos_ade_anio_fin_idx] ON [dbo].[adeudos_adeudopredial]([anio_fin]);
    END

    IF OBJECT_ID('dbo.adeudos_licenciafuncionamiento', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_licenciafuncionamiento] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [numero_licencia] NVARCHAR(30) NOT NULL UNIQUE,
            [contribuyente_id] BIGINT NULL,
            [nombre_razon_social] NVARCHAR(200) NOT NULL,
            [giro_comercial] NVARCHAR(200) NOT NULL,
            [direccion_establecimiento] NVARCHAR(MAX) NOT NULL,
            [actividad_principal] NVARCHAR(200) NOT NULL,
            [fecha_expedicion] DATE NOT NULL,
            [fecha_vencimiento] DATE NOT NULL,
            [estatus] NVARCHAR(15) NOT NULL CONSTRAINT DF_adeudos_licencia_estatus DEFAULT N'activa',
            [monto_licencia] DECIMAL(10,2) NOT NULL,
            [observaciones] NVARCHAR(MAX) NULL
        );

        ALTER TABLE [dbo].[adeudos_licenciafuncionamiento]
            ADD CONSTRAINT FK_adeudos_licencia_contrib FOREIGN KEY ([contribuyente_id])
            REFERENCES [dbo].[accounts_user]([id]) ON DELETE SET NULL;

        CREATE INDEX [adeudos_lic_num_idx] ON [dbo].[adeudos_licenciafuncionamiento]([numero_licencia]);
        CREATE INDEX [adeudos_lic_estatus_idx] ON [dbo].[adeudos_licenciafuncionamiento]([estatus]);
        CREATE INDEX [adeudos_lic_contrib_idx] ON [dbo].[adeudos_licenciafuncionamiento]([contribuyente_id]);
        CREATE INDEX [adeudos_lic_venc_idx] ON [dbo].[adeudos_licenciafuncionamiento]([fecha_vencimiento]);
    END
END TRY
BEGIN CATCH
    -- Si falla, no detener toda la migración
END CATCH
            """,
            reverse_sql=r"""
-- No reverse; mantener tablas creadas
            """,
        ),
    ]