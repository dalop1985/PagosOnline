from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('logs', '0002_fix_missing_contexto'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
BEGIN TRY
    ALTER TABLE [dbo].[logs_logerror]
        ALTER COLUMN [detalle] NVARCHAR(MAX) NULL;
END TRY
BEGIN CATCH
END CATCH
""",
            reverse_sql=r"""
-- No reverse
""",
        ),
    ]