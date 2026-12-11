"""URL routes for the users app."""

from django.urls import path
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.users.constants import (
    ROUTE_AUTH_CHANGE_PASSWORD,
    ROUTE_AUTH_LOGIN,
    ROUTE_AUTH_ME,
    ROUTE_AUTH_REFRESH,
    ROUTE_AUTH_REGISTER,
)
from apps.users.views import ChangePasswordView, MeView, RegisterView

urlpatterns = [
    path("register", RegisterView.as_view(), name=ROUTE_AUTH_REGISTER),
    path(
        "login",
        TokenObtainPairView.as_view(permission_classes=[AllowAny]),
        name=ROUTE_AUTH_LOGIN,
    ),
    path(
        "refresh",
        TokenRefreshView.as_view(permission_classes=[AllowAny]),
        name=ROUTE_AUTH_REFRESH,
    ),
    path("me", MeView.as_view(), name=ROUTE_AUTH_ME),
    path("change-password", ChangePasswordView.as_view(), name=ROUTE_AUTH_CHANGE_PASSWORD),
]
