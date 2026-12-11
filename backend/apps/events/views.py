"""Thin API views for events."""

from django.db.models import QuerySet
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response

from apps.events.models import Event
from apps.events.selectors import get_upcoming_events, search_upcoming_events
from apps.events.serializers import AddSeatsSerializer, EventSerializer
from apps.events.services import add_seats
from common.permissions import IsAdminRole


class EventViewSet(viewsets.ModelViewSet):
    """CRUD and search viewset for events with role-based permissions."""

    serializer_class = EventSerializer
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    def get_queryset(self) -> QuerySet[Event]:
        """Use upcoming-events selector for list; full queryset for detail actions."""
        if self.action == "list":
            return get_upcoming_events()
        return Event.objects.all()

    def get_permissions(self) -> list[BasePermission]:
        """Require admin role for mutations and authentication for reads."""
        if self.action in ("create", "update", "destroy", "add_seats"):
            return [IsAuthenticated(), IsAdminRole()]
        return [IsAuthenticated()]

    @action(detail=False, methods=["get"], url_path="search")
    def search(self, request: Request) -> Response:
        """Search and filter upcoming events with pagination."""
        queryset = search_upcoming_events(request.query_params)
        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(serializer.data)

    @action(detail=True, methods=["post"], url_path="add-seats")
    def add_seats(self, request: Request, pk: str | None = None) -> Response:
        """Add seats to an upcoming event (admin only)."""
        serializer = AddSeatsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = add_seats(event_id=int(pk), seats=serializer.validated_data["seats"])
        return Response(EventSerializer(event).data, status=status.HTTP_200_OK)
