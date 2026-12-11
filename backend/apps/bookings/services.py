"""Business logic for ticket bookings."""

from typing import Any

from django.db import transaction

from apps.bookings.constants import MIN_TICKETS_PER_BOOKING, BookingStatus
from apps.bookings.exceptions import (
    BookingAlreadyCancelled,
    EventAlreadyStarted,
    InvalidTicketCount,
    NotBookingOwner,
    SeatsUnavailable,
)
from apps.bookings.models import Booking
from apps.events.models import Event


def _validate_ticket_count(tickets: int) -> None:
    """Validate that tickets is a real integer (not bool) and >= 1."""
    is_valid_int = isinstance(tickets, int) and not isinstance(tickets, bool)
    if not is_valid_int or tickets < MIN_TICKETS_PER_BOOKING:
        raise InvalidTicketCount()


def _lock_upcoming_event(event_id: int) -> Event:
    """Lock the Event row for update and ensure the event has not started."""
    event = Event.objects.select_for_update().get(pk=event_id)
    if event.has_started:
        raise EventAlreadyStarted()
    return event


def book_tickets(*, user: Any, event_id: int, tickets: int) -> Booking:
    """Book tickets for an upcoming event atomically and snapshot the total price."""
    _validate_ticket_count(tickets)

    with transaction.atomic():
        event = _lock_upcoming_event(event_id)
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


def cancel_booking(*, user: Any, booking_id: int) -> Booking:
    """Cancel a confirmed booking for an upcoming event and restore seats atomically."""
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(pk=booking_id)
        if booking.user_id != user.id:
            raise NotBookingOwner()
        if booking.status == BookingStatus.CANCELLED:
            raise BookingAlreadyCancelled()

        event = _lock_upcoming_event(booking.event_id)
        booking.status = BookingStatus.CANCELLED
        event.seats_available += booking.tickets
        event.save(update_fields=["seats_available"])
        booking.save(update_fields=["status"])
        return booking
