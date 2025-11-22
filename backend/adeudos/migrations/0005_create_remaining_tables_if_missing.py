from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('adeudos', '0004_tramiteusuario'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
BEGIN TRY
    -- INPC Mensual
    IF OBJECT_ID('dbo.adeudos_inpcmensual', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_inpcmensual] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [anio] INT NOT NULL,
            [mes] INT NOT NULL,
            [valor] DECIMAL(10,6) NOT NULL,
            [fecha_publicacion] DATE NOT NULL,
            [fecha_registro] DATETIME2 NOT NULL CONSTRAINT DF_adeudos_inpcmensual_reg DEFAULT SYSUTCDATETIME()
        );
        CREATE UNIQUE INDEX [adeudos_inpc_unq] ON [dbo].[adeudos_inpcmensual]([anio],[mes]);
        CREATE INDEX [adeudos_inpc_pub_idx] ON [dbo].[adeudos_inpcmensual]([fecha_publicacion]);
    END

    -- Tasa Recargo
    IF OBJECT_ID('dbo.adeudos_tasarecargo', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_tasarecargo] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [anio] INT NOT NULL,
            [mes] INT NOT NULL,
            [tipo] NVARCHAR(20) NOT NULL,
            [tasa_mensual] DECIMAL(5,2) NOT NULL,
            [tasa_anual] DECIMAL(5,2) NOT NULL,
            [fecha_publicacion] DATE NOT NULL,
            [fecha_registro] DATETIME2 NOT NULL CONSTRAINT DF_adeudos_tasarecargo_reg DEFAULT SYSUTCDATETIME()
        );
        CREATE UNIQUE INDEX [adeudos_tasa_unq] ON [dbo].[adeudos_tasarecargo]([anio],[mes],[tipo]);
        CREATE INDEX [adeudos_tasa_pub_idx] ON [dbo].[adeudos_tasarecargo]([fecha_publicacion]);
        CREATE INDEX [adeudos_tasa_tipo_idx] ON [dbo].[adeudos_tasarecargo]([tipo]);
    END

    -- PaseCaja
    IF OBJECT_ID('dbo.adeudos_pasecaja', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_pasecaja] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [serie] NVARCHAR(10) NOT NULL CONSTRAINT DF_adeudos_pase_serie DEFAULT N'A',
            [folio] NVARCHAR(20) NOT NULL UNIQUE,
            [contribuyente_id] BIGINT NOT NULL,
            [clave_catastral] NVARCHAR(30) NULL,
            [numero_licencia] NVARCHAR(30) NULL,
            [tipo_documento] NVARCHAR(20) NOT NULL,
            [total_a_pagar] DECIMAL(12,2) NOT NULL,
            [fecha_generacion] DATETIME2 NOT NULL CONSTRAINT DF_adeudos_pase_gen DEFAULT SYSUTCDATETIME(),
            [fecha_vencimiento] DATETIME2 NOT NULL,
            [estatus] NVARCHAR(15) NOT NULL CONSTRAINT DF_adeudos_pase_estatus DEFAULT N'activo',
            [observaciones] NVARCHAR(MAX) NULL
        );
        ALTER TABLE [dbo].[adeudos_pasecaja]
            ADD CONSTRAINT FK_adeudos_pase_user FOREIGN KEY ([contribuyente_id])
            REFERENCES [dbo].[accounts_user]([id]) ON DELETE CASCADE;
        CREATE INDEX [adeudos_pase_user_idx] ON [dbo].[adeudos_pasecaja]([contribuyente_id]);
        CREATE INDEX [adeudos_pase_clave_idx] ON [dbo].[adeudos_pasecaja]([clave_catastral]);
        CREATE INDEX [adeudos_pase_lic_idx] ON [dbo].[adeudos_pasecaja]([numero_licencia]);
        CREATE INDEX [adeudos_pase_estatus_idx] ON [dbo].[adeudos_pasecaja]([estatus]);
        CREATE INDEX [adeudos_pase_venc_idx] ON [dbo].[adeudos_pasecaja]([fecha_vencimiento]);
    END

    -- PaseCajaDetalle
    IF OBJECT_ID('dbo.adeudos_pasecajadetalle', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_pasecajadetalle] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [pase_caja_id] BIGINT NOT NULL,
            [descripcion] NVARCHAR(200) NOT NULL,
            [cantidad] DECIMAL(10,2) NOT NULL CONSTRAINT DF_adeudos_det_cant DEFAULT 1.00,
            [precio_unitario] DECIMAL(10,2) NOT NULL,
            [importe] DECIMAL(10,2) NOT NULL
        );
        ALTER TABLE [dbo].[adeudos_pasecajadetalle]
            ADD CONSTRAINT FK_adeudos_det_pase FOREIGN KEY ([pase_caja_id])
            REFERENCES [dbo].[adeudos_pasecaja]([id]) ON DELETE CASCADE;
    END

    -- Adeudo Mensual Basura
    IF OBJECT_ID('dbo.adeudos_adeudomensualbasura', 'U') IS NULL
    BEGIN
        CREATE TABLE [dbo].[adeudos_adeudomensualbasura] (
            [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            [clave_catastral] NVARCHAR(30) NOT NULL,
            [anio] INT NOT NULL,
            [mes] INT NOT NULL,
            [monto] DECIMAL(10,2) NOT NULL,
            [estatus] NVARCHAR(15) NOT NULL CONSTRAINT DF_adeudos_bas_estatus DEFAULT N'activo',
            [fecha_vencimiento] DATE NOT NULL,
            [fecha_pago] DATETIME2 NULL
        );
        CREATE UNIQUE INDEX [adeudos_bas_unq] ON [dbo].[adeudos_adeudomensualbasura]([clave_catastral],[anio],[mes]);
        CREATE INDEX [adeudos_bas_clave_idx] ON [dbo].[adeudos_adeudomensualbasura]([clave_catastral]);
        CREATE INDEX [adeudos_bas_estatus_idx] ON [dbo].[adeudos_adeudomensualbasura]([estatus]);
        CREATE INDEX [adeudos_bas_anio_mes_idx] ON [dbo].[adeudos_adeudomensualbasura]([anio],[mes]);
    END
END TRY
BEGIN CATCH
END CATCH
            """,
            reverse_sql=r"""
-- No reverse; mantener tablas creadas
            """,
        )
    ]