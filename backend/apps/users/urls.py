"""URL routes for the users app."""

from django.urls import path
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.users.views import MeView, RegisterView

urlpatterns = [
    path("register", RegisterView.as_view(), name="auth-register"),
    path(
        "login",
        TokenObtainPairView.as_view(permission_classes=[AllowAny]),
        name="auth-login",
    ),
    path(
        "refresh",
        TokenRefreshView.as_view(permission_classes=[AllowAny]),
        name="auth-refresh",
    ),
    path("me", MeView.as_view(), name="auth-me"),
]
