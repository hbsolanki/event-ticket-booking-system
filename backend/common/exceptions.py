"""Custom DRF exception handler mapping domain exceptions to HTTP responses."""

from typing import Any

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

from apps.bookings.exceptions import EventAlreadyStarted, InvalidTicketCount, SeatsUnavailable
from apps.events.models import Event


def custom_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    """Delegate to DRF's default handler, then map booking domain exceptions."""
    response = exception_handler(exc, context)
    if response is not None:
        return response

    if isinstance(exc, (InvalidTicketCount, SeatsUnavailable)):
        return Response({"tickets": [str(exc)]}, status=status.HTTP_400_BAD_REQUEST)

    if isinstance(exc, EventAlreadyStarted):
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    if isinstance(exc, Event.DoesNotExist):
        return Response({"detail": "Event not found."}, status=status.HTTP_404_NOT_FOUND)

    return None
