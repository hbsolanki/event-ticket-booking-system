"""Unit tests for add_seats service."""

from datetime import timedelta

import pytest
from django.utils import timezone

from apps.events.exceptions import EventHasStarted, InvalidSeatCount
from apps.events.models import Event
from apps.events.services import add_seats
from apps.events.tests.factories import EventFactory


@pytest.mark.django_db
class TestAddSeatsService:
    """Tests for add_seats(event_id, seats)."""

    def test_add_seats_success(self) -> None:
        """seats_available increases by seats and the updated event is returned."""
        event = EventFactory(seats_available=20)

        updated = add_seats(event_id=event.id, seats=30)

        assert updated.id == event.id
        assert updated.seats_available == 50
        event.refresh_from_db()
        assert event.seats_available == 50

    def test_add_seats_to_sold_out_event_makes_it_available(self) -> None:
        """Adding seats to a sold-out event sets is_sold_out to False."""
        event = EventFactory(seats_available=0)
        assert event.is_sold_out is True

        updated = add_seats(event_id=event.id, seats=15)

        assert updated.seats_available == 15
        assert updated.is_sold_out is False

    @pytest.mark.parametrize("bad_seats", [0, -1, -20, 1.5, "10", True, False])
    def test_invalid_seat_count_raises_and_changes_nothing(self, bad_seats: object) -> None:
        """Non-positive or non-int (including bool) seat counts raise InvalidSeatCount."""
        event = EventFactory(seats_available=25)

        with pytest.raises(InvalidSeatCount):
            add_seats(event_id=event.id, seats=bad_seats)  # type: ignore[arg-type]

        event.refresh_from_db()
        assert event.seats_available == 25

    def test_unknown_event_raises_does_not_exist(self) -> None:
        """Unknown event_id raises Event.DoesNotExist."""
        with pytest.raises(Event.DoesNotExist):
            add_seats(event_id=999999, seats=10)

    def test_started_event_raises_event_has_started(self) -> None:
        """Adding seats to an already-started event raises EventHasStarted."""
        event = EventFactory(
            starts_at=timezone.now() - timedelta(minutes=10),
            seats_available=10,
        )

        with pytest.raises(EventHasStarted):
            add_seats(event_id=event.id, seats=10)

        event.refresh_from_db()
        assert event.seats_available == 10
