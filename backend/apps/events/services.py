"""Business logic for events."""

from django.db import transaction

from apps.events.constants import MIN_SEATS_TO_ADD
from apps.events.exceptions import EventHasStarted, InvalidSeatCount
from apps.events.models import Event


def _validate_seat_count(seats: int) -> None:
    """Validate that seats is a real integer (not bool) and >= 1."""
    is_valid_int = isinstance(seats, int) and not isinstance(seats, bool)
    if not is_valid_int or seats < MIN_SEATS_TO_ADD:
        raise InvalidSeatCount()


def add_seats(*, event_id: int, seats: int) -> Event:
    """Add seats to an upcoming event atomically and return the updated Event."""
    _validate_seat_count(seats)

    with transaction.atomic():
        event = Event.objects.select_for_update().get(pk=event_id)
        if event.has_started:
            raise EventHasStarted()

        event.seats_available += seats
        event.save(update_fields=["seats_available", "updated_at"])
        return event
