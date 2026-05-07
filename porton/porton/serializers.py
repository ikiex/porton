from rest_framework import serializers
from .models import Evento


class EventoSerializer(serializers.ModelSerializer):
    usuario = serializers.CharField(source="usuario.username", read_only=True)
    qr = serializers.CharField(source="qr.codigo", read_only=True)

    class Meta:
        model = Evento
        fields = ["id", "accion", "detalle", "usuario", "qr", "fecha","evidencia",]