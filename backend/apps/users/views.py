"""Thin API views for user authentication."""

from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.constants import AUTH_SCHEMA_TAG, MSG_PASSWORD_UPDATED
from apps.users.models import User
from apps.users.serializers import (
    ChangePasswordSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserSerializer,
)
from apps.users.services import change_password


class RegisterView(APIView):
    """Public endpoint for registering a new user account."""

    permission_classes = [AllowAny]

    @extend_schema(
        tags=[AUTH_SCHEMA_TAG],
        summary="Register a new user",
        request=RegisterSerializer,
        responses={201: RegisterSerializer},
    )
    def post(self, request: Request) -> Response:
        """Validate registration input and return the created user summary."""
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@extend_schema(tags=[AUTH_SCHEMA_TAG])
class MeView(generics.RetrieveUpdateAPIView):
    """Retrieve or partially update the currently authenticated user's profile."""

    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_serializer_class(self) -> type[UserSerializer | ProfileUpdateSerializer]:
        """Return ProfileUpdateSerializer for PATCH requests and UserSerializer otherwise."""
        if self.request.method == "PATCH":
            return ProfileUpdateSerializer
        return UserSerializer

    def get_object(self) -> User:
        """Return the authenticated request user."""
        return self.request.user  # type: ignore[return-value]


class ChangePasswordView(APIView):
    """Authenticated endpoint for changing the current user's password."""

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=[AUTH_SCHEMA_TAG],
        summary="Change current user password",
        request=ChangePasswordSerializer,
        responses={200: {"type": "object", "properties": {"detail": {"type": "string"}}}},
    )
    def post(self, request: Request) -> Response:
        """Validate password change input and delegate update to the service layer."""
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        change_password(
            user=request.user,  # type: ignore[arg-type]
            current_password=serializer.validated_data["current_password"],
            new_password=serializer.validated_data["new_password"],
        )
        return Response({"detail": MSG_PASSWORD_UPDATED}, status=status.HTTP_200_OK)
