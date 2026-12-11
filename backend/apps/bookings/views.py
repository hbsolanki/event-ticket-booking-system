"""Thin API views for bookings."""

from django.db.models import QuerySet
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.bookings.models import Booking
from apps.bookings.selectors import get_user_bookings
from apps.bookings.serializers import (
    BookingDetailSerializer,
    BookingSerializer,
    BookTicketsSerializer,
)
from apps.bookings.services import book_tickets


class BookTicketsView(APIView):
    """POST /api/events/<event_id>/book endpoint."""

    permission_classes = [IsAuthenticated]

    def post(self, request: Request, event_id: int) -> Response:
        """Validate ticket count and create a booking for the authenticated user."""
        serializer = BookTicketsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = book_tickets(
            user=request.user,
            event_id=event_id,
            tickets=serializer.validated_data["tickets"],
        )
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class MyBookingsView(generics.ListAPIView):
    """GET /api/bookings/me endpoint returning the user's bookings."""

    permission_classes = [IsAuthenticated]
    serializer_class = BookingDetailSerializer

    def get_queryset(self) -> QuerySet[Booking]:
        """Return bookings belonging to the authenticated user."""
        return get_user_bookings(self.request.user)
