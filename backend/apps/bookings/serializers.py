"""Serializers for booking creation and listing."""

from rest_framework import serializers

from apps.bookings.constants import MIN_TICKETS_PER_BOOKING
from apps.bookings.models import Booking
from apps.events.models import Event


class BookTicketsSerializer(serializers.Serializer):
    """Input serializer for booking tickets."""

    tickets = serializers.IntegerField(min_value=MIN_TICKETS_PER_BOOKING)


class BookingSerializer(serializers.ModelSerializer):
    """Serializer for booking creation responses."""

    class Meta:
        """Serializer metadata."""

        model = Booking
        fields = ("id", "event", "tickets", "total_price", "status", "booked_at")
        read_only_fields = fields


class BookingEventSummarySerializer(serializers.ModelSerializer):
    """Compact event serializer embedded in my-bookings responses."""

    class Meta:
        """Serializer metadata."""

        model = Event
        fields = ("id", "code", "name", "venue", "starts_at")
        read_only_fields = fields


class BookingDetailSerializer(serializers.ModelSerializer):
    """Serializer for listing a user's bookings with nested event details."""

    event = BookingEventSummarySerializer(read_only=True)

    class Meta:
        """Serializer metadata."""

        model = Booking
        fields = ("id", "event", "tickets", "total_price", "status", "booked_at")
        read_only_fields = fields
