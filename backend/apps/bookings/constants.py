"""Domain constants for the bookings app."""

from django.db import models

BOOKING_STATUS_CONFIRMED = "confirmed"
BOOKING_STATUS_CANCELLED = "cancelled"


class BookingStatus(models.TextChoices):
    """Supported booking statuses."""

    CONFIRMED = BOOKING_STATUS_CONFIRMED, "Confirmed"
    CANCELLED = BOOKING_STATUS_CANCELLED, "Cancelled"


MAX_STATUS_LENGTH = 10
MIN_TICKETS_PER_BOOKING = 1
PRICE_MAX_DIGITS = 10
PRICE_DECIMAL_PLACES = 2
