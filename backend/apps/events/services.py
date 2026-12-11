"""Business logic for events."""

from django.db import transaction

from apps.events.constants import MIN_SEATS_TO_ADD
from apps.events.exceptions import EventHasStarted, InvalidSeatCount
from apps.events.models import Event
from common.validators import validate_positive_int


def lock_upcoming_event(
    event_id: int,
    *,
    started_exc: type[Exception] = EventHasStarted,
) -> Event:
    """Lock an Event row for update and raise started_exc if it has already started."""
    event = Event.objects.select_for_update().get(pk=event_id)
    if event.has_started:
        raise started_exc()
    return event


def add_seats(*, event_id: int, seats: int) -> Event:
    """Add seats to an upcoming event atomically and return the updated Event."""
    validate_positive_int(seats, min_value=MIN_SEATS_TO_ADD, exception_cls=InvalidSeatCount)

    with transaction.atomic():
        event = lock_upcoming_event(event_id)
        event.seats_available += seats
        event.save(update_fields=["seats_available", "updated_at"])
        return event
