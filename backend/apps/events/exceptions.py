"""Domain exceptions for the events app."""

from apps.events.constants import (
    ERROR_EVENT_DEFAULT,
    ERROR_EVENT_HAS_STARTED,
    ERROR_INVALID_SEAT_COUNT,
)


class EventError(Exception):
    """Base exception for all event domain errors."""

    default_message = ERROR_EVENT_DEFAULT

    def __init__(self, message: str | None = None) -> None:
        """Initialize the exception with a custom or default message."""
        super().__init__(message or self.default_message)


class InvalidSeatCount(EventError):
    """Raised when the requested seat count to add is not a positive integer."""

    default_message = ERROR_INVALID_SEAT_COUNT


class EventHasStarted(EventError):
    """Raised when attempting to add seats to an event that has already started."""

    default_message = ERROR_EVENT_HAS_STARTED
