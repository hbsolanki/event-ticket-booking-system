"""Thin API views for bookings."""

from django.db.models import QuerySet
from drf_spectacular.utils import extend_schema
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
from apps.bookings.services import book_tickets, cancel_booking


class BookTicketsView(APIView):
    """POST /api/events/<event_id>/book endpoint."""

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Bookings"],
        summary="Book tickets for an upcoming event",
        request=BookTicketsSerializer,
        responses={201: BookingSerializer},
    )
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


@extend_schema(tags=["Bookings"], summary="List current user's bookings")
class MyBookingsView(generics.ListAPIView):
    """GET /api/bookings/me endpoint returning the user's bookings."""

    permission_classes = [IsAuthenticated]
    serializer_class = BookingDetailSerializer

    def get_queryset(self) -> QuerySet[Booking]:
        """Return bookings belonging to the authenticated user."""
        if getattr(self, "swagger_fake_view", False):
            return Booking.objects.none()
        return get_user_bookings(self.request.user)


class CancelBookingView(APIView):
    """POST /api/bookings/<booking_id>/cancel endpoint."""

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Bookings"],
        summary="Cancel a booking",
        request=None,
        responses={200: BookingSerializer},
    )
    def post(self, request: Request, booking_id: int) -> Response:
        """Cancel a booking owned by the authenticated user and restore seats."""
        booking = cancel_booking(user=request.user, booking_id=booking_id)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)
