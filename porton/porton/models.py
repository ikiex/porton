import uuid
from django.db import models
from django.utils import timezone
from usuarios.models import Usuario


TIPOS_QR = [
        ("VISITA", "Visita"),
        ("RESIDENTE", "Residente"),
        ("SERVICIO", "Servicio"),
    ]

class AccesoQR(models.Model):
    
    codigo = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        db_index=True
    )

    tipo = models.CharField(
        max_length=20,
        choices=TIPOS_QR,
        default="VISITA"
    )

    nombre_visitante = models.CharField(max_length=100)

    creado_por = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        related_name="qr_creados"
    )

    fecha_creacion = models.DateTimeField(auto_now_add=True)

    fecha_expiracion = models.DateTimeField()

    usado = models.BooleanField(default=False)

    fecha_uso = models.DateTimeField(null=True, blank=True)

    @property
    def expirado(self):
        return timezone.now() > self.fecha_expiracion
    

    def __str__(self):
        return f"{self.nombre_visitante} ({self.tipo})"


class Evento(models.Model):

    accion = models.CharField(max_length=50)
    detalle = models.TextField(null=True, blank=True)
    usuario = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    qr = models.ForeignKey(
        "AccesoQR",
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    # 🆕 FOTO DE EVIDENCIA
    evidencia = models.ImageField(
        upload_to="evidencias/",
        null=True,
        blank=True
    )

    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.accion} - {self.fecha}"


