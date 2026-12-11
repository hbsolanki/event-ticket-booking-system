"""Thin API views for events."""

from django.db.models import QuerySet
from rest_framework import viewsets
from rest_framework.permissions import BasePermission, IsAuthenticated

from apps.events.models import Event
from apps.events.selectors import get_upcoming_events
from apps.events.serializers import EventSerializer
from common.permissions import IsAdminRole


class EventViewSet(viewsets.ModelViewSet):
    """CRUD viewset for events with role-based permissions."""

    serializer_class = EventSerializer
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    def get_queryset(self) -> QuerySet[Event]:
        """Use upcoming-events selector for list; full queryset for detail actions."""
        if self.action == "list":
            return get_upcoming_events()
        return Event.objects.all()

    def get_permissions(self) -> list[BasePermission]:
        """Require admin role for mutations and authentication for reads."""
        if self.action in ("create", "update", "destroy"):
            return [IsAuthenticated(), IsAdminRole()]
        return [IsAuthenticated()]
