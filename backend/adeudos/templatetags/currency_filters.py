# backend/adeudos/templatetags/currency_filters.py
from django import template
from num2words import num2words

register = template.Library()

@register.filter
def currency_to_words(value):
    try:
        # Convertir a float y manejar formato MX
        number = float(value)
        # Convertir a letras en español (moneda: pesos)
        words = num2words(number, lang='es', to='currency')
        # Reemplazar "euros" por "pesos" si es necesario
        return words.replace('euro', 'peso').replace('euros', 'pesos').capitalize()
    except Exception:
        return "Error al convertir"