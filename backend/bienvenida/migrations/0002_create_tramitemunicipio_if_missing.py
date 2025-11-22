from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('bienvenida', '0001_initial'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'bienvenida_tramitemunicipio'
)
BEGIN
    CREATE TABLE [dbo].[bienvenida_tramitemunicipio] (
        [id] BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [nombre] NVARCHAR(200) NOT NULL,
        [descripcion] NVARCHAR(MAX) NOT NULL,
        [categoria] NVARCHAR(20) NOT NULL,
        [icono] NVARCHAR(50) NOT NULL CONSTRAINT DF_bienvenida_tram_icono DEFAULT 'FileText',
        [url_tramite] NVARCHAR(2000) NULL,
        [activo] BIT NOT NULL CONSTRAINT DF_bienvenida_tram_activo DEFAULT 1,
        [orden] INT NOT NULL CONSTRAINT DF_bienvenida_tram_orden DEFAULT 1,
        [fecha_registro] DATETIME2 NOT NULL CONSTRAINT DF_bienvenida_tram_reg DEFAULT SYSUTCDATETIME(),
        [fecha_actualizacion] DATETIME2 NOT NULL CONSTRAINT DF_bienvenida_tram_act DEFAULT SYSUTCDATETIME()
    );

    CREATE INDEX [bienvenida__categor_e35d43_idx]
        ON [dbo].[bienvenida_tramitemunicipio] ([categoria]);

    CREATE INDEX [bienvenida__activo_4f8755_idx]
        ON [dbo].[bienvenida_tramitemunicipio] ([activo]);

    CREATE INDEX [bienvenida__orden_fd3def_idx]
        ON [dbo].[bienvenida_tramitemunicipio] ([orden]);
END
""",
            reverse_sql=r"""
IF EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'bienvenida_tramitemunicipio'
)
BEGIN
    DROP TABLE [dbo].[bienvenida_tramitemunicipio];
END
""",
        ),
    ]