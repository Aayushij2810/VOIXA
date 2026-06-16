"""
ASGI config for voixa_backend project.
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'voixa_backend.settings')

application = get_asgi_application()


