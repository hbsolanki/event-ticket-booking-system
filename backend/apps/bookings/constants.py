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

ERROR_BOOKING_DEFAULT = "A booking error occurred."
ERROR_INVALID_TICKET_COUNT = "Tickets must be a positive integer."
ERROR_SEATS_UNAVAILABLE = "Requested number of seats is not available."
ERROR_EVENT_ALREADY_STARTED = "Cannot book tickets for an event that has already started."
ERROR_NOT_BOOKING_OWNER = "You do not have permission to cancel this booking."
ERROR_BOOKING_ALREADY_CANCELLED = "This booking has already been cancelled."
