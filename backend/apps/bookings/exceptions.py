"""Domain exceptions for the bookings app."""

from apps.bookings.constants import (
    ERROR_BOOKING_DEFAULT,
    ERROR_EVENT_ALREADY_STARTED,
    ERROR_INVALID_TICKET_COUNT,
    ERROR_SEATS_UNAVAILABLE,
)


class BookingError(Exception):
    """Base exception for all booking domain errors."""

    default_message = ERROR_BOOKING_DEFAULT

    def __init__(self, message: str | None = None) -> None:
        """Initialize the exception with a custom or default message."""
        super().__init__(message or self.default_message)


class InvalidTicketCount(BookingError):
    """Raised when the requested ticket count is not a positive integer."""

    default_message = ERROR_INVALID_TICKET_COUNT


class SeatsUnavailable(BookingError):
    """Raised when an event does not have enough available seats."""

    default_message = ERROR_SEATS_UNAVAILABLE


class EventAlreadyStarted(BookingError):
    """Raised when attempting to book an event that has already started."""

    default_message = ERROR_EVENT_ALREADY_STARTED
