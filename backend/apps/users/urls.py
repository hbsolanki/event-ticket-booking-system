"""URL routes for the users app."""

from django.urls import path
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.users.views import RegisterView

urlpatterns = [
    path("register", RegisterView.as_view(), name="auth-register"),
    path(
        "login",
        TokenObtainPairView.as_view(permission_classes=[AllowAny]),
        name="auth-login",
    ),
]
