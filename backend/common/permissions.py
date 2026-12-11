"""Shared DRF permission classes."""

from rest_framework.permissions import BasePermission
from rest_framework.request import Request
from rest_framework.views import APIView


class IsAdminRole(BasePermission):
    """Allow access only to authenticated users with role='admin'."""

    def has_permission(self, request: Request, view: APIView) -> bool:
        """Return True if the requesting user is authenticated and has admin role."""
        user = request.user
        return bool(user and user.is_authenticated and getattr(user, "is_admin", False))
