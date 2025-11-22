from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ('logs', '0001_initial'),
    ]

    operations = [
        migrations.RunSQL(
            sql=r"""
IF COL_LENGTH('dbo.logs_logerror', 'contexto') IS NULL
BEGIN
    ALTER TABLE [dbo].[logs_logerror]
        ADD [contexto] NVARCHAR(MAX) NULL CONSTRAINT DF_logs_logerror_contexto DEFAULT N'{}';
END
""",
            reverse_sql=r"""
-- No reverse
""",
        ),
    ]