from django.urls import path
from .views import AbrirPortonView, EventosView, GenerarQRView, ValidarQRView

urlpatterns = [
    path('abrir/', AbrirPortonView.as_view()),
    path('eventos/', EventosView.as_view()),

    # 👇 AGREGA ESTO
    path('accesos/generar/', GenerarQRView.as_view()),
    path('accesos/validar/', ValidarQRView.as_view()),
]