import re
from urllib.request import urlopen
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from adeudos.models import INPCMensual, TasaRecargo


class Command(BaseCommand):
    help = 'Carga INPC mensual y tasas de recargo desde 2010 usando fuente pública'

    def add_arguments(self, parser):
        parser.add_argument('--start-year', type=int, default=2010)
        parser.add_argument('--end-year', type=int, default=timezone.now().year)
        parser.add_argument('--web-url', type=str,
                            default='http://www.apta.com.mx/aptace/info/iyf_inpc.php')
        parser.add_argument('--recargo-mensual', type=float, default=1.50)
        parser.add_argument('--recargo-anual', type=float, default=18.00)
        parser.add_argument('--dry-run', action='store_true')
        parser.add_argument('--csv-inpc', type=str, default='')
        parser.add_argument('--csv-tasas', type=str, default='')

    def handle(self, *args, **options):
        start_year = int(options['start_year'])
        end_year = int(options['end_year'])
        url = options['web_url']
        recargo_mensual = float(options['recargo_mensual'])
        recargo_anual = float(options['recargo_anual'])
        dry = bool(options['dry_run'])

        registros_inpc = []
        csv_inpc = options['csv_inpc']
        if csv_inpc:
            registros_inpc = self._leer_csv_inpc(csv_inpc)
        else:
            contenido = self._descargar(url)
            years = self._parsear_years(contenido)
            years = [y for y in years if start_year <= y <= end_year]
            meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
            for idx_mes, mes in enumerate(meses, start=1):
                valores = self._parsear_linea_mes(contenido, mes, len(years))
                if not valores:
                    continue
                for i, year in enumerate(years):
                    try:
                        valor = float(valores[i])
                    except Exception:
                        continue
                    registros_inpc.append((year, idx_mes, valor))

        if not registros_inpc:
            self.stdout.write(self.style.WARNING('No se pudieron extraer valores INPC; use --csv-inpc para cargar manualmente'))
        else:
            self.stdout.write(self.style.SUCCESS(f'Se extrajeron {len(registros_inpc)} valores INPC'))

        if dry:
            self.stdout.write('Dry run: no se guardan datos')
            return

        with transaction.atomic():
            creados_inpc = 0
            for anio, mes, valor in registros_inpc:
                obj, created = INPCMensual.objects.get_or_create(
                    anio=anio, mes=mes,
                    defaults={
                        'valor': valor,
                        'fecha_publicacion': timezone.datetime(anio, mes, 25).date()
                    }
                )
                if not created:
                    obj.valor = valor
                    obj.save(update_fields=['valor'])
                else:
                    creados_inpc += 1

            registros_tasa = []
            csv_tasas = options['csv_tasas']
            if csv_tasas:
                registros_tasa = self._leer_csv_tasas(csv_tasas)
            if registros_tasa:
                for anio, mes, tasa_m, tasa_a in registros_tasa:
                    obj, created = TasaRecargo.objects.get_or_create(
                        anio=anio, mes=mes, tipo='ordinario',
                        defaults={
                            'tasa_mensual': tasa_m,
                            'tasa_anual': tasa_a,
                            'fecha_publicacion': timezone.datetime(anio, mes, 10).date()
                        }
                    )
                    if not created:
                        obj.tasa_mensual = tasa_m
                        obj.tasa_anual = tasa_a
                        obj.save(update_fields=['tasa_mensual', 'tasa_anual'])
                creados_tasa = len(registros_tasa)
            else:
                creados_tasa = 0

        self.stdout.write(self.style.SUCCESS(
            f'INPC guardados: {creados_inpc}, Tasas recargo guardadas/norm: {creados_tasa}'))

    def _descargar(self, url):
        try:
            with urlopen(url) as resp:
                data = resp.read()
                try:
                    return data.decode('utf-8', errors='ignore')
                except Exception:
                    return data.decode('latin-1', errors='ignore')
        except Exception as e:
            return ''

    def _parsear_years(self, html):
        m = re.search(r"Mes\s+((?:\d{4}\s+)+)", html)
        if not m:
            nums = re.findall(r"(20\d{2})", html)
            return sorted(set(int(n) for n in nums))
        parts = m.group(1).strip().split()
        return [int(p) for p in parts]

    def _parsear_linea_mes(self, html, mes_abbr, ncols):
        # Buscar la fila del mes y extraer ncols números decimales
        # Admite coma o punto, limpia caracteres no numéricos
        pattern = rf"{mes_abbr}\s+((?:[0-9][0-9\.,]*\s+){{{ncols}}})"
        m = re.search(pattern, html)
        if not m:
            return []
        row = m.group(1)
        vals = re.findall(r"([0-9][0-9\.,]*)", row)
        return [v.replace(',', '.') for v in vals[:ncols]]

    def _leer_csv_inpc(self, path):
        datos = []
        try:
            with open(path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#'):
                        continue
                    parts = [p.strip() for p in line.split(',')]
                    if len(parts) != 3:
                        continue
                    anio = int(parts[0])
                    mes = int(parts[1])
                    valor = float(parts[2])
                    datos.append((anio, mes, valor))
        except Exception:
            return []
        return datos

    def _leer_csv_tasas(self, path):
        datos = []
        try:
            with open(path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#'):
                        continue
                    parts = [p.strip() for p in line.split(',')]
                    if len(parts) != 4:
                        continue
                    anio = int(parts[0])
                    mes = int(parts[1])
                    tasa_m = float(parts[2])
                    tasa_a = float(parts[3])
                    datos.append((anio, mes, tasa_m, tasa_a))
        except Exception:
            return []
        return datos