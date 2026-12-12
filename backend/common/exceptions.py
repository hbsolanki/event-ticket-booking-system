"""Custom DRF exception handler mapping domain exceptions to HTTP responses."""

from typing import Any

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

from apps.bookings.exceptions import (
    BookingAlreadyCancelled,
    EventAlreadyStarted,
    InvalidTicketCount,
    NotBookingOwner,
    SeatsUnavailable,
)
from apps.bookings.models import Booking
from apps.events.exceptions import EventHasStarted, InvalidSeatCount
from apps.events.models import Event
from apps.users.exceptions import InvalidCurrentPassword, PasswordUnchanged
from common.constants import (
    ERROR_BOOKING_NOT_FOUND,
    ERROR_EVENT_NOT_FOUND,
    ERROR_KEY_CURRENT_PASSWORD,
    ERROR_KEY_DETAIL,
    ERROR_KEY_NEW_PASSWORD,
    ERROR_KEY_SEATS,
    ERROR_KEY_TICKETS,
)

_EXCEPTION_MAP: dict[type[Exception], tuple[int, str]] = {
    InvalidTicketCount: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_TICKETS),
    SeatsUnavailable: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_TICKETS),
    InvalidSeatCount: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_SEATS),
    InvalidCurrentPassword: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_CURRENT_PASSWORD),
    PasswordUnchanged: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_NEW_PASSWORD),
    EventAlreadyStarted: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_DETAIL),
    EventHasStarted: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_DETAIL),
    BookingAlreadyCancelled: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_DETAIL),
    NotBookingOwner: (status.HTTP_403_FORBIDDEN, ERROR_KEY_DETAIL),
    Event.DoesNotExist: (status.HTTP_404_NOT_FOUND, ERROR_KEY_DETAIL),
    Booking.DoesNotExist: (status.HTTP_404_NOT_FOUND, ERROR_KEY_DETAIL),
}

_NOT_FOUND_MESSAGES: dict[type[Exception], str] = {
    Event.DoesNotExist: ERROR_EVENT_NOT_FOUND,
    Booking.DoesNotExist: ERROR_BOOKING_NOT_FOUND,
}


def custom_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    """Delegate to DRF's default handler, then map domain exceptions via _EXCEPTION_MAP."""
    response = exception_handler(exc, context)
    if response is not None:
        return response

    mapping = _EXCEPTION_MAP.get(type(exc))
    if mapping is None:
        return None

    status_code, key = mapping
    message = _NOT_FOUND_MESSAGES.get(type(exc), str(exc))
    payload: dict[str, Any] = {key: message if key == ERROR_KEY_DETAIL else [message]}
    return Response(payload, status=status_code)
