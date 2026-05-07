import hmac
import paho.mqtt.publish as publish
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from rest_framework import status
from .permisos import EsAdmin

from rest_framework.generics import ListAPIView
from django.utils import timezone
from datetime import timedelta
from .serializers import EventoSerializer

from django.utils.dateparse import parse_datetime
from django.conf import settings

from .models import Evento, AccesoQR
import uuid as uuid_lib
import time
from .utils import generar_firma


class AbrirPortonView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        usuario = request.user

        # Verificar último comando
        ultimo = Evento.objects.filter(
            accion="ABRIR",
        ).order_by("-fecha").first()

        if ultimo and timezone.now() - ultimo.fecha < timedelta(seconds=5):
            return Response({
                "mensaje": "El portón ya está en proceso de apertura"
            }, status=429)

        try:

            # Enviar comando MQTT
            publish.single(
                "porton/comando",
                "ABRIR",
                hostname=settings.MQTT_BROKER,
                auth={
                    "username": "porton_api",
                    "password": "local"
                }
            )

            Evento.objects.create(
                accion="ABRIR",
                usuario=usuario,
                detalle="Apertura manual desde app"
            )

            return Response({
                "mensaje": "Comando enviado al portón"
            })

        except Exception as e:

            Evento.objects.create(
                accion="ERROR",
                usuario=usuario,
                detalle=str(e)
            )

            return Response({
                "error": "No se pudo enviar el comando",
                "detalle": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        

class EventosView(ListAPIView):
    serializer_class = EventoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if not user.is_superuser:
            return Evento.objects.none()

        queryset = Evento.objects.all().order_by("-fecha")

        desde = self.request.query_params.get("desde")
        hasta = self.request.query_params.get("hasta")

        if desde and hasta:
            dt_desde = parse_datetime(desde)
            dt_hasta = parse_datetime(hasta)

            if dt_desde and timezone.is_naive(dt_desde):
                dt_desde = timezone.make_aware(dt_desde)

            if dt_hasta and timezone.is_naive(dt_hasta):
                dt_hasta = timezone.make_aware(dt_hasta)

            queryset = queryset.filter(fecha__range=[dt_desde, dt_hasta])

        else:
            hace_una_hora = timezone.now() - timedelta(hours=1)
            queryset = queryset.filter(fecha__gte=hace_una_hora)

        return queryset


class ValidarQRView(APIView):

    permission_classes = [IsAuthenticated, EsAdmin]
    

    def post(self, request):

        codigo = request.data.get("codigo")
        usuario = request.user
        foto = request.FILES.get("foto")

        if not codigo:
            return Response({"error": "Código requerido"}, status=400)

        # 🔹 1. Parseo del QR
        try:
            uuid_str, timestamp_str, firma = codigo.split(".")
        except ValueError:

            Evento.objects.create(
                accion="QR_INVALIDO",
                usuario=usuario,
                detalle=f"Formato incorrecto: {codigo}"
            )

            return Response({"error": "QR inválido"}, status=400)

        # 🔹 2. Validar UUID
        try:
            uuid_obj = uuid_lib.UUID(uuid_str)
        except ValueError:

            Evento.objects.create(
                accion="QR_INVALIDO",
                usuario=usuario,
                detalle="UUID inválido"
            )

            return Response({"error": "QR inválido"}, status=400)

        # 🔹 3. Validar timestamp
        try:
            timestamp = int(timestamp_str)
        except ValueError:

            Evento.objects.create(
                accion="QR_INVALIDO",
                usuario=usuario,
                detalle="Timestamp inválido"
            )

            return Response({"error": "QR inválido"}, status=400)

        # 🔹 4. Validar firma (anti manipulación)
        data = f"{uuid_str}.{timestamp_str}"
        firma_valida = generar_firma(data)

        if not hmac.compare_digest(firma, firma_valida):

            Evento.objects.create(
                accion="QR_TAMPER",
                usuario=usuario,
                detalle="QR alterado o falso"
            )

            return Response({"error": "QR inválido"}, status=400)

        # 🔹 5. Validar expiración corta (anti reenvío)
        if int(time.time()) - timestamp > 300:

            Evento.objects.create(
                accion="QR_EXPIRADO_TOKEN",
                usuario=usuario,
                detalle="QR expirado por tiempo"
            )

            return Response({"error": "QR expirado"}, status=400)

        # 🔹 6. Validar contra BD (con lock)
        try:
            with transaction.atomic():

                acceso = AccesoQR.objects.select_for_update().get(
                    codigo=uuid_obj
                )

                if acceso.usado:

                    Evento.objects.create(
                        accion="QR_RECHAZADO",
                        usuario=usuario,
                        qr=acceso,
                        detalle="QR ya utilizado"
                    )

                    return Response({"error": "QR ya usado"}, status=400)

                if acceso.expirado:

                    Evento.objects.create(
                        accion="QR_EXPIRADO",
                        usuario=usuario,
                        qr=acceso,
                        detalle="QR expirado"
                    )

                    return Response({"error": "QR expirado"}, status=400)

                # ✅ Marcar como usado (protegido)
                acceso.usado = True
                acceso.fecha_uso = timezone.now()
                acceso.save()

        except AccesoQR.DoesNotExist:
            return Response({"error": "QR inválido"}, status=404)

        # 🔹 7. Registrar acceso peatonal (SIN MQTT)
        try:

            Evento.objects.create(
                accion="QR_VALIDADO",
                usuario=usuario,
                qr=acceso,
                detalle=f"Acceso autorizado a {acceso.nombre_visitante}"
            )

            Evento.objects.create(
                accion="ACCESO_VISITANTE",
                usuario=usuario,
                qr=acceso,
                detalle=f"Ingreso de visitante {acceso.nombre_visitante}",
                evidencia=foto
            )

            if not foto:
                return Response({
                    "error": "Se requiere evidencia fotográfica"
                }, status=400)

            return Response({
                "mensaje": "Acceso peatonal autorizado",
                "visitante": acceso.nombre_visitante
            })

        except Exception as e:

            Evento.objects.create(
                accion="ERROR",
                usuario=usuario,
                qr=acceso,
                detalle=str(e)
            )

            return Response({
                "error": "Error al registrar acceso",
                "detalle": str(e)
            }, status=500)
        

class GenerarQRView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        nombre = request.data.get("nombre_visitante")

        acceso = AccesoQR.objects.create(
            nombre_visitante=nombre,
            creado_por=request.user,
            fecha_expiracion=timezone.now() + timedelta(hours=4)
        )

        timestamp = str(int(time.time()))

        data = f"{acceso.codigo}.{timestamp}"
        firma = generar_firma(data)

        qr_final = f"{data}.{firma}"

        Evento.objects.create(
            accion="QR_GENERADO",
            usuario=request.user,
            qr=acceso,
            detalle=f"QR generado para {nombre}"
        )

        return Response({
            "qr": qr_final
        })