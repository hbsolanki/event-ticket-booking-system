"""Business logic for ticket bookings."""

from typing import Any

from django.db import transaction

from apps.bookings.constants import MIN_TICKETS_PER_BOOKING
from apps.bookings.exceptions import EventAlreadyStarted, InvalidTicketCount, SeatsUnavailable
from apps.bookings.models import Booking
from apps.events.models import Event


def _validate_ticket_count(tickets: int) -> None:
    """Validate that tickets is a real integer (not bool) and >= 1."""
    is_valid_int = isinstance(tickets, int) and not isinstance(tickets, bool)
    if not is_valid_int or tickets < MIN_TICKETS_PER_BOOKING:
        raise InvalidTicketCount()


def book_tickets(*, user: Any, event_id: int, tickets: int) -> Booking:
    """Book tickets for an upcoming event atomically and snapshot the total price."""
    _validate_ticket_count(tickets)

    with transaction.atomic():
        event = Event.objects.select_for_update().get(pk=event_id)
        if event.has_started:
            raise EventAlreadyStarted()
        if tickets > event.seats_available:
            raise SeatsUnavailable()

        event.seats_available -= tickets
        event.save(update_fields=["seats_available"])

        return Booking.objects.create(
            user=user,
            event=event,
            tickets=tickets,
            total_price=event.ticket_price * tickets,
        )
