"""Thin API views for user authentication."""

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.serializers import RegisterSerializer


class RegisterView(APIView):
    """Public endpoint for registering a new user account."""

    permission_classes = [AllowAny]

    def post(self, request: Request) -> Response:
        """Validate registration input and return the created user summary."""
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
