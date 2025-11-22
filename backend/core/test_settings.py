from .settings import *

# Base de datos para testing
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'test_db.sqlite3',
    }
}

# Desactivar email en testing
EMAIL_BACKEND = 'django.core.mail.backends.locmem.EmailBackend'

# Desactivar logging en testing
LOGGING = {}