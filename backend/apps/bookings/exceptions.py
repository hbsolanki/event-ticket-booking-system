"""Domain exceptions for the bookings app."""


class BookingError(Exception):
    """Base exception for all booking domain errors."""

    default_message = "A booking error occurred."

    def __init__(self, message: str | None = None) -> None:
        super().__init__(message or self.default_message)


class InvalidTicketCount(BookingError):
    """Raised when the requested ticket count is not a positive integer."""

    default_message = "Tickets must be a positive integer."


class SeatsUnavailable(BookingError):
    """Raised when an event does not have enough available seats."""

    default_message = "Requested number of seats is not available."


class EventAlreadyStarted(BookingError):
    """Raised when attempting to book an event that has already started."""

    default_message = "Cannot book tickets for an event that has already started."
