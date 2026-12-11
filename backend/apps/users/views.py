"""Thin API views for user authentication."""

from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.constants import AUTH_SCHEMA_TAG
from apps.users.models import User
from apps.users.serializers import RegisterSerializer, UserSerializer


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


@extend_schema(tags=[AUTH_SCHEMA_TAG], summary="Get current authenticated user")
class MeView(generics.RetrieveAPIView):
    """Return the currently authenticated user's profile."""

    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self) -> User:
        """Return the authenticated request user."""
        return self.request.user  # type: ignore[return-value]
