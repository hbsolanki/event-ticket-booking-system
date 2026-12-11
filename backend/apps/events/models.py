"""Event model."""

from django.db import models
from django.utils import timezone

from apps.events.constants import (
    MAX_CATEGORY_LENGTH,
    MAX_CODE_LENGTH,
    MAX_NAME_LENGTH,
    MAX_VENUE_LENGTH,
    MIN_TICKET_PRICE,
    TICKET_PRICE_DECIMAL_PLACES,
    TICKET_PRICE_MAX_DIGITS,
    EventCategory,
)


class Event(models.Model):
    """Represents a ticketed event."""

    code = models.CharField(max_length=MAX_CODE_LENGTH, unique=True)
    name = models.CharField(max_length=MAX_NAME_LENGTH)
    venue = models.CharField(max_length=MAX_VENUE_LENGTH)
    category = models.CharField(max_length=MAX_CATEGORY_LENGTH, choices=EventCategory.choices)
    starts_at = models.DateTimeField()
    ticket_price = models.DecimalField(
        max_digits=TICKET_PRICE_MAX_DIGITS,
        decimal_places=TICKET_PRICE_DECIMAL_PLACES,
    )
    seats_available = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        """Model metadata and database constraints."""

        ordering = ["starts_at"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(ticket_price__gte=MIN_TICKET_PRICE),
                name="event_ticket_price_gte_0",
            ),
        ]

    @property
    def has_started(self) -> bool:
        """Return True if the event start time has passed or is now."""
        return self.starts_at <= timezone.now()

    @property
    def is_sold_out(self) -> bool:
        """Return True if no seats remain available."""
        return self.seats_available == 0

    def __str__(self) -> str:
        """Return code and name for display."""
        return f"{self.code} - {self.name}"
