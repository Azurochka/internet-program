from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import api_views

urlpatterns = [
    path("token/", TokenObtainPairView.as_view(), name="api-token"),
    path("token/refresh/", TokenRefreshView.as_view(), name="api-token-refresh"),
    path("signup/", api_views.SignUpView.as_view(), name="api-signup"),
    path("me/", api_views.MeView.as_view(), name="api-me"),
]
