"""Serializers for Event CRUD endpoints."""

from datetime import datetime
from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from apps.events.models import Event


class EventSerializer(serializers.ModelSerializer):
    """Serializer for creating, updating, and displaying events."""

    class Meta:
        """Serializer metadata."""

        model = Event
        fields = (
            "id",
            "code",
            "name",
            "venue",
            "category",
            "starts_at",
            "ticket_price",
            "seats_available",
            "has_started",
            "is_sold_out",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "has_started", "is_sold_out", "created_at", "updated_at")

    def get_fields(self) -> dict[str, serializers.Field]:
        """Make seats_available read-only on updates so PUT ignores seat changes."""
        fields = super().get_fields()
        if self.instance is not None:
            fields["seats_available"].read_only = True
        return fields

    def validate_code(self, value: str) -> str:
        """Normalize event code to trimmed uppercase and enforce case-insensitive uniqueness."""
        normalized = value.strip().upper()
        queryset = Event.objects.filter(code__iexact=normalized)
        if self.instance is not None:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("An event with this code already exists.")
        return normalized

    def validate_ticket_price(self, value: Decimal) -> Decimal:
        """Ensure ticket_price is non-negative."""
        if value < 0:
            raise serializers.ValidationError("Ticket price cannot be negative.")
        return value

    def validate_seats_available(self, value: int) -> int:
        """Ensure seats_available is non-negative."""
        if value < 0:
            raise serializers.ValidationError("Seats available cannot be negative.")
        return value

    def validate_starts_at(self, value: datetime) -> datetime:
        """Reject past start times when creating a new event."""
        if self.instance is None and value <= timezone.now():
            raise serializers.ValidationError("Event start time must be in the future.")
        return value
