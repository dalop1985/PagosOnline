from django.utils import timezone
from decimal import Decimal, ROUND_HALF_UP
from .models import INPCMensual, TasaRecargo, AdeudoPredial, AdeudoMensualBasura


def obtener_periodos_pendientes(adeudo_predial):
    """
    Obtiene los periodos pendientes de pago para un adeudo predial
    """
    periodos = []
    anio_actual = timezone.now().year

    # Determinar rango de años a mostrar
    anio_inicio = max(adeudo_predial.anio_inicio, anio_actual - 5)  # Últimos 5 años
    anio_fin = min(adeudo_predial.anio_fin, anio_actual)

    for anio in range(anio_inicio, anio_fin + 1):
        for periodo in ['ENERO-FEBRERO-MARZO', 'ABRIL-MAYO-JUNIO', 'JULIO-AGOSTO-SEPTIEMBRE',
                        'OCTUBRE-NOVIEMBRE-DICIEMBRE']:
            periodos.append({
                'anio': anio,
                'periodo': periodo,
                'seleccionado': False
            })

    return periodos


def calcular_factor_actualizacion(fecha_inicio, fecha_fin):
    """
    Calcula el factor de actualización usando el INPC
    """
    try:
        # Obtener el INPC del mes de inicio y fin
        mes_inicio = fecha_inicio.month
        anio_inicio = fecha_inicio.year
        mes_fin = fecha_fin.month
        anio_fin = fecha_fin.year

        # Obtener valores INPC
        inpc_inicio = INPCMensual.objects.get(anio=anio_inicio, mes=mes_inicio)
        inpc_fin = INPCMensual.objects.get(anio=anio_fin, mes=mes_fin)

        # Calcular factor
        factor = inpc_fin.valor / inpc_inicio.valor
        return factor.quantize(Decimal('0.000000'))

    except (INPCMensual.DoesNotExist, ZeroDivisionError):
        # Factor por defecto (3% anual)
        dias = (fecha_fin - fecha_inicio).days
        factor_anual = Decimal('1.03')
        factor_diario = factor_anual ** (Decimal('1') / Decimal('365'))
        return (factor_diario ** dias).quantize(Decimal('0.000000'))


def calcular_recargos(monto_base, fecha_vencimiento, fecha_pago=None):
    """
    Calcula los recargos por pago extemporáneo
    """
    if not fecha_pago:
        fecha_pago = timezone.now().date()

    if fecha_pago <= fecha_vencimiento:
        return Decimal('0.00')

    # Calcular días de mora
    dias_mora = (fecha_pago - fecha_vencimiento).days

    try:
        # Obtener tasa de recargo vigente
        mes_vencimiento = fecha_vencimiento.month
        anio_vencimiento = fecha_vencimiento.year

        tasa_recargo = TasaRecargo.objects.get(anio=anio_vencimiento, mes=mes_vencimiento, tipo='ordinario')
        tasa_diaria = tasa_recargo.tasa_mensual / Decimal('30')

        # Calcular recargo por días de mora
        recargo = monto_base * (tasa_diaria / Decimal('100')) * dias_mora
        return recargo.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    except TasaRecargo.DoesNotExist:
        # Tasa por defecto (1.5% mensual)
        tasa_diaria = Decimal('1.5') / Decimal('30')
        recargo = monto_base * (tasa_diaria / Decimal('100')) * dias_mora
        return recargo.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


def calcular_adeudo_predial(adeudo_predial):
    """
    Calcula el adeudo predial completo con actualizaciones y recargos
    """
    fecha_actual = timezone.now().date()
    detalles_periodos = []
    total_a_pagar = Decimal('0.00')

    # Calcular para cada periodo
    for anio in range(adeudo_predial.anio_inicio, adeudo_predial.anio_fin + 1):
        for periodo_num, periodo in enumerate(
                ['ENERO-FEBRERO-MARZO', 'ABRIL-MAYO-JUNIO', 'JULIO-AGOSTO-SEPTIEMBRE', 'OCTUBRE-NOVIEMBRE-DICIEMBRE'],
                1):
            # Determinar fecha de vencimiento del periodo
            if periodo_num == 1:
                fecha_vencimiento = timezone.datetime(anio, 3, 31).date()
            elif periodo_num == 2:
                fecha_vencimiento = timezone.datetime(anio, 6, 30).date()
            elif periodo_num == 3:
                fecha_vencimiento = timezone.datetime(anio, 9, 30).date()
            else:
                fecha_vencimiento = timezone.datetime(anio, 12, 31).date()

            # Calcular monto base del periodo
            monto_base = adeudo_predial.valor_catastral * Decimal('0.01')  # 1% del valor catastral

            # Calcular actualización
            factor_actualizacion = calcular_factor_actualizacion(
                timezone.datetime(anio, 1, 1).date(),
                fecha_actual
            )
            monto_actualizacion = (monto_base * factor_actualizacion) - monto_base

            # Calcular recargos si aplica
            recargo = calcular_recargos(
                monto_base + monto_actualizacion,
                fecha_vencimiento
            )

            # Total del periodo
            total_periodo = monto_base + monto_actualizacion + recargo
            total_a_pagar += total_periodo

            detalles_periodos.append({
                'anio': anio,
                'periodo': periodo,
                'importe_original': float(monto_base.quantize(Decimal('0.01'))),
                'monto_actualizacion': float(monto_actualizacion.quantize(Decimal('0.01'))),
                'monto_recargos': float(recargo.quantize(Decimal('0.01'))),
                'total': float(total_periodo.quantize(Decimal('0.01'))),
                'fecha_vencimiento': fecha_vencimiento.isoformat(),
                'pagado': False
            })

    return {
        'total_a_pagar': float(total_a_pagar.quantize(Decimal('0.01'))),
        'detalles_periodos': detalles_periodos,
        'fecha_calculo': fecha_actual.isoformat()
    }


def calcular_adeudo_predial_por_periodos(adeudo_predial, anios_seleccionados=None, periodos_seleccionados=None,
                                         incluir_actualizacion=True, incluir_recargos=True):
    """
    Calcula el adeudo predial para periodos específicos
    """
    if anios_seleccionados is None:
        anios_seleccionados = list(range(adeudo_predial.anio_inicio, adeudo_predial.anio_fin + 1))

    if periodos_seleccionados is None:
        periodos_seleccionados = ['ENERO-FEBRERO-MARZO', 'ABRIL-MAYO-JUNIO', 'JULIO-AGOSTO-SEPTIEMBRE',
                                  'OCTUBRE-NOVIEMBRE-DICIEMBRE']

    fecha_actual = timezone.now().date()
    detalles_periodos = []
    total_a_pagar = Decimal('0.00')

    for anio in anios_seleccionados:
        if anio < adeudo_predial.anio_inicio or anio > adeudo_predial.anio_fin:
            continue

        for periodo in periodos_seleccionados:
            periodo_num = periodos_seleccionados.index(periodo) + 1

            # Determinar fecha de vencimiento
            if periodo_num == 1:
                fecha_vencimiento = timezone.datetime(anio, 3, 31).date()
            elif periodo_num == 2:
                fecha_vencimiento = timezone.datetime(anio, 6, 30).date()
            elif periodo_num == 3:
                fecha_vencimiento = timezone.datetime(anio, 9, 30).date()
            else:
                fecha_vencimiento = timezone.datetime(anio, 12, 31).date()

            # Calcular monto base
            monto_base = adeudo_predial.valor_catastral * Decimal('0.01')

            # Calcular actualización si aplica
            monto_actualizacion = Decimal('0.00')
            if incluir_actualizacion:
                factor_actualizacion = calcular_factor_actualizacion(
                    timezone.datetime(anio, 1, 1).date(),
                    fecha_actual
                )
                monto_actualizacion = (monto_base * factor_actualizacion) - monto_base

            # Calcular recargos si aplica
            recargo = Decimal('0.00')
            if incluir_recargos:
                recargo = calcular_recargos(
                    monto_base + monto_actualizacion,
                    fecha_vencimiento
                )

            # Total del periodo
            total_periodo = monto_base + monto_actualizacion + recargo
            total_a_pagar += total_periodo

            detalles_periodos.append({
                'anio': anio,
                'periodo': periodo,
                'importe_original': float(monto_base.quantize(Decimal('0.01'))),
                'monto_actualizacion': float(
                    monto_actualizacion.quantize(Decimal('0.01'))) if incluir_actualizacion else 0.0,
                'monto_recargos': float(recargo.quantize(Decimal('0.01'))) if incluir_recargos else 0.0,
                'total': float(total_periodo.quantize(Decimal('0.01'))),
                'fecha_vencimiento': fecha_vencimiento.isoformat(),
                'pagado': False
            })

    return {
        'total_a_pagar': float(total_a_pagar.quantize(Decimal('0.01'))),
        'detalles_periodos': detalles_periodos,
        'fecha_calculo': fecha_actual.isoformat(),
        'incluye_actualizacion': incluir_actualizacion,
        'incluye_recargos': incluir_recargos
    }


def calcular_adeudo_basura(clave_catastral, anio=None, mes=None):
    """
    Calcula el adeudo de servicio de basura
    """
    if anio is None:
        anio = timezone.now().year
    if mes is None:
        mes = timezone.now().month

    try:
        adeudo = AdeudoMensualBasura.objects.get(
            clave_catastral=clave_catastral,
            anio=anio,
            mes=mes,
            estatus='activo'
        )

        # Calcular recargos si el pago es extemporáneo
        fecha_actual = timezone.now().date()
        if fecha_actual > adeudo.fecha_vencimiento:
            recargo = calcular_recargos(adeudo.monto, adeudo.fecha_vencimiento, fecha_actual)
            total = adeudo.monto + recargo
        else:
            recargo = Decimal('0.00')
            total = adeudo.monto

        return {
            'clave_catastral': clave_catastral,
            'anio': anio,
            'mes': mes,
            'monto_base': float(adeudo.monto),
            'monto_recargos': float(recargo),
            'total': float(total),
            'fecha_vencimiento': adeudo.fecha_vencimiento.isoformat()
        }

    except AdeudoMensualBasura.DoesNotExist:
        # Si no existe el adeudo para este mes, crear uno nuevo
        monto_base = Decimal('50.00')  # Monto base por defecto

        adeudo = AdeudoMensualBasura.objects.create(
            clave_catastral=clave_catastral,
            anio=anio,
            mes=mes,
            monto=monto_base,
            estatus='activo',
            fecha_vencimiento=timezone.datetime(anio, mes, 20).date()
        )

        return {
            'clave_catastral': clave_catastral,
            'anio': anio,
            'mes': mes,
            'monto_base': float(monto_base),
            'monto_recargos': 0.0,
            'total': float(monto_base),
            'fecha_vencimiento': adeudo.fecha_vencimiento.isoformat()
        }