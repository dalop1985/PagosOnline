from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('accounts', '0001_initial'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
IF COL_LENGTH('dbo.accounts_contribuyenteperfil', 'estatus_validacion') IS NULL
BEGIN
    ALTER TABLE [dbo].[accounts_contribuyenteperfil]
        ADD [estatus_validacion] NVARCHAR(12) NOT NULL CONSTRAINT DF_accounts_perfil_estatus DEFAULT 'pendiente';
END

IF COL_LENGTH('dbo.accounts_contribuyenteperfil', 'fecha_registro') IS NULL
BEGIN
    ALTER TABLE [dbo].[accounts_contribuyenteperfil]
        ADD [fecha_registro] DATETIME2 NOT NULL CONSTRAINT DF_accounts_perfil_reg DEFAULT SYSUTCDATETIME();
END

IF COL_LENGTH('dbo.accounts_contribuyenteperfil', 'fecha_actualizacion') IS NULL
BEGIN
    ALTER TABLE [dbo].[accounts_contribuyenteperfil]
        ADD [fecha_actualizacion] DATETIME2 NOT NULL CONSTRAINT DF_accounts_perfil_act DEFAULT SYSUTCDATETIME();
END

IF COL_LENGTH('dbo.accounts_contribuyenteperfil', 'documento_frente') IS NULL
BEGIN
    ALTER TABLE [dbo].[accounts_contribuyenteperfil]
        ADD [documento_frente] NVARCHAR(255) NULL;
END

IF COL_LENGTH('dbo.accounts_contribuyenteperfil', 'documento_reverso') IS NULL
BEGIN
    ALTER TABLE [dbo].[accounts_contribuyenteperfil]
        ADD [documento_reverso] NVARCHAR(255) NULL;
END

IF COL_LENGTH('dbo.accounts_contribuyenteperfil', 'documento_extra') IS NULL
BEGIN
    ALTER TABLE [dbo].[accounts_contribuyenteperfil]
        ADD [documento_extra] NVARCHAR(255) NULL;
END
""",
            reverse_sql=r"""
-- No reverse
""",
        ),
    ]