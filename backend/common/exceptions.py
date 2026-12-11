"""Custom DRF exception handler mapping domain exceptions to HTTP responses."""

from typing import Any

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

from apps.bookings.exceptions import EventAlreadyStarted, InvalidTicketCount, SeatsUnavailable
from apps.events.exceptions import EventHasStarted, InvalidSeatCount
from apps.events.models import Event
from common.constants import (
    ERROR_EVENT_NOT_FOUND,
    ERROR_KEY_DETAIL,
    ERROR_KEY_SEATS,
    ERROR_KEY_TICKETS,
)

_EXCEPTION_MAP: dict[type[Exception], tuple[int, str]] = {
    InvalidTicketCount: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_TICKETS),
    SeatsUnavailable: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_TICKETS),
    InvalidSeatCount: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_SEATS),
    EventAlreadyStarted: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_DETAIL),
    EventHasStarted: (status.HTTP_400_BAD_REQUEST, ERROR_KEY_DETAIL),
    Event.DoesNotExist: (status.HTTP_404_NOT_FOUND, ERROR_KEY_DETAIL),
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
    message = ERROR_EVENT_NOT_FOUND if isinstance(exc, Event.DoesNotExist) else str(exc)
    payload: dict[str, Any] = {
        key: [message] if key in (ERROR_KEY_TICKETS, ERROR_KEY_SEATS) else message
    }
    return Response(payload, status=status_code)
