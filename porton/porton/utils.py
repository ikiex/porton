import hmac
import hashlib
import base64
from django.conf import settings


def generar_firma(data: str) -> str:
    firma = hmac.new(
        settings.QR_SECRET_KEY.encode(),
        data.encode(),
        hashlib.sha256
    ).digest()

    return base64.urlsafe_b64encode(firma).decode()