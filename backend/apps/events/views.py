"""Thin API views for events."""

from datetime import date
from decimal import Decimal

from django.db.models import QuerySet
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response

from apps.events.constants import (
    FILTER_PARAM_CATEGORY,
    FILTER_PARAM_DATE_FROM,
    FILTER_PARAM_DATE_TO,
    FILTER_PARAM_MAX_PRICE,
    FILTER_PARAM_MIN_PRICE,
    FILTER_PARAM_NAME,
    FILTER_PARAM_VENUE,
    EventCategory,
)
from apps.events.models import Event
from apps.events.selectors import get_upcoming_events, search_upcoming_events
from apps.events.serializers import AddSeatsSerializer, EventSerializer
from apps.events.services import add_seats
from common.permissions import IsAdminRole


@extend_schema_view(
    list=extend_schema(tags=["Events"], summary="List upcoming events"),
    retrieve=extend_schema(tags=["Events"], summary="Retrieve an event"),
    create=extend_schema(tags=["Events"], summary="Create an event"),
    update=extend_schema(tags=["Events"], summary="Update an event"),
    destroy=extend_schema(tags=["Events"], summary="Delete an event"),
)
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

    @extend_schema(
        tags=["Events"],
        summary="Search upcoming events",
        parameters=[
            OpenApiParameter(FILTER_PARAM_NAME, str, description="Partial name match"),
            OpenApiParameter(FILTER_PARAM_VENUE, str, description="Partial venue match"),
            OpenApiParameter(
                FILTER_PARAM_CATEGORY,
                str,
                enum=EventCategory.values,
                description="Exact event category",
            ),
            OpenApiParameter(FILTER_PARAM_DATE_FROM, date, description="Inclusive start date"),
            OpenApiParameter(FILTER_PARAM_DATE_TO, date, description="Inclusive end date"),
            OpenApiParameter(FILTER_PARAM_MIN_PRICE, Decimal, description="Minimum ticket price"),
            OpenApiParameter(FILTER_PARAM_MAX_PRICE, Decimal, description="Maximum ticket price"),
        ],
        responses={200: EventSerializer(many=True)},
    )
    @action(detail=False, methods=["get"], url_path="search")
    def search(self, request: Request) -> Response:
        """Search and filter upcoming events with pagination."""
        queryset = search_upcoming_events(request.query_params)
        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(serializer.data)

    @extend_schema(
        tags=["Events"],
        summary="Add seats to an upcoming event",
        request=AddSeatsSerializer,
        responses={200: EventSerializer},
    )
    @action(detail=True, methods=["post"], url_path="add-seats")
    def add_seats(self, request: Request, pk: str | None = None) -> Response:
        """Add seats to an upcoming event (admin only)."""
        serializer = AddSeatsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = add_seats(event_id=int(pk), seats=serializer.validated_data["seats"])
        return Response(EventSerializer(event).data, status=status.HTTP_200_OK)
