from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .models import Usuario
from .serializers import RegistroSerializer, UsuarioSerializer, UsuarioUpdateSerializer

class RegistroView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegistroSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response({"mensaje": "Usuario creado correctamente"})

        return Response(serializer.errors, status=400)

class UsuarioActualView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "username": user.username,
            "email": user.email,
            "casa": user.casa,
            "is_superuser": user.is_superuser,
            "must_change_password": user.must_change_password,
            "cuota_pagada": user.cuota_pagada

        })

class ListaUsuariosView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = UsuarioSerializer
    queryset = Usuario.objects.all()


class CrearUsuarioView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        data = request.data.copy()
        data["must_change_password"] = True

        serializer = RegistroSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)


class CambiarCuotaView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, user_id):
        try:
            usuario = Usuario.objects.get(id=user_id)
            usuario.cuota_pagada = not usuario.cuota_pagada
            usuario.save()
            return Response({"cuota_pagada": usuario.cuota_pagada})
        except Usuario.DoesNotExist:
            return Response(status=404)


class ResetPasswordView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, user_id):
        try:
            usuario = Usuario.objects.get(id=user_id)
            nueva = request.data.get("password")

            usuario.set_password(nueva)
            usuario.must_change_password = True
            usuario.save()

            return Response({"mensaje": "Contraseña actualizada"})
        except Usuario.DoesNotExist:
            return Response(status=404)


class EliminarUsuarioView(APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, user_id):
        try:
            usuario = Usuario.objects.get(id=user_id)
            usuario.delete()
            return Response(status=204)
        except Usuario.DoesNotExist:
            return Response(status=404)


class ActualizarUsuarioView(APIView):
    permission_classes = [IsAdminUser]

    def put(self, request, user_id):
        try:
            usuario = Usuario.objects.get(id=user_id)
        except Usuario.DoesNotExist:
            return Response(status=404)

        serializer = UsuarioUpdateSerializer(usuario, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)
    

class CambiarPasswordPropiaView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        nueva = request.data.get("password")

        if not nueva:
            return Response(
                {"error": "Debe enviar una contraseña"},
                status=400
            )

        user.set_password(nueva)

        # AQUÍ es donde debe ir 👇
        user.must_change_password = False

        user.save()

        return Response({"mensaje": "Contraseña cambiada correctamente"})