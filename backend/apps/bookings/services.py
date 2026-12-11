"""Business logic for ticket bookings."""

from typing import Any

from django.db import transaction

from apps.bookings.constants import MIN_TICKETS_PER_BOOKING
from apps.bookings.exceptions import EventAlreadyStarted, InvalidTicketCount, SeatsUnavailable
from apps.bookings.models import Booking
from apps.events.models import Event


def book_tickets(*, user: Any, event_id: int, tickets: int) -> Booking:
    """Book tickets for an upcoming event atomically and snapshot the total price."""
    if isinstance(tickets, bool) or not isinstance(tickets, int) or tickets < MIN_TICKETS_PER_BOOKING:
        raise InvalidTicketCount()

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
