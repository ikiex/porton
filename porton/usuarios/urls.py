from django.urls import path
from .views import (RegistroView, UsuarioActualView, ListaUsuariosView, CrearUsuarioView,
                    CambiarCuotaView, ResetPasswordView, EliminarUsuarioView, ActualizarUsuarioView,
                    CambiarPasswordPropiaView)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('registro/', RegistroView.as_view()),

    path('login/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    path('me/', UsuarioActualView.as_view()),

    path('', ListaUsuariosView.as_view()),
    path('crear/', CrearUsuarioView.as_view()),
    path('<int:user_id>/cuota/', CambiarCuotaView.as_view()),
    path('<int:user_id>/password/', ResetPasswordView.as_view()),
    path('<int:user_id>/', EliminarUsuarioView.as_view()),
    path('<int:user_id>/actualizar/', ActualizarUsuarioView.as_view()),
    path('password/cambiar/', CambiarPasswordPropiaView.as_view()),
]