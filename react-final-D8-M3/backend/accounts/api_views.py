from rest_framework import generics, permissions

from .serializers import MeSerializer, SignUpSerializer


class SignUpView(generics.CreateAPIView):
    """Регистрация клиента."""

    serializer_class = SignUpSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []


class MeView(generics.RetrieveUpdateAPIView):
    """Профиль вошедшего пользователя и его роль: client или staff."""

    serializer_class = MeSerializer
    http_method_names = ["get", "patch"]

    def get_object(self):
        return self.request.user
