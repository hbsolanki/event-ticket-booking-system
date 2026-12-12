"""Booking model."""

from django.conf import settings
from django.db import models

from apps.bookings.constants import (
    MAX_STATUS_LENGTH,
    MIN_TICKETS_PER_BOOKING,
    PRICE_DECIMAL_PLACES,
    PRICE_MAX_DIGITS,
    BookingStatus,
)


class Booking(models.Model):
    """Represents a user's ticket booking for an event."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    event = models.ForeignKey(
        "events.Event",
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    tickets = models.PositiveIntegerField()
    total_price = models.DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMAL_PLACES,
    )
    booked_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=MAX_STATUS_LENGTH,
        choices=BookingStatus.choices,
        default=BookingStatus.CONFIRMED,
    )

    class Meta:
        """Model metadata and database constraints."""

        ordering = ["-booked_at", "-id"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(tickets__gte=MIN_TICKETS_PER_BOOKING),
                name="booking_tickets_gte_1",
            ),
        ]

    def __str__(self) -> str:
        """Return booking identifier and event code."""
        return f"Booking #{self.pk} ({self.event.code})"
