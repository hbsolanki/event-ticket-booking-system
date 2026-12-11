"""Unit tests for booking services."""

from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from apps.bookings.exceptions import (
    BookingError,
    EventAlreadyStarted,
    InvalidTicketCount,
    SeatsUnavailable,
)
from apps.bookings.models import Booking
from apps.bookings.services import book_tickets
from apps.events.models import Event
from apps.events.tests.factories import EventFactory
from apps.users.tests.factories import UserFactory


@pytest.mark.django_db
class TestBookTicketsService:
    """Tests for book_tickets(user, event_id, tickets)."""

    def test_exception_hierarchy(self) -> None:
        """All booking domain exceptions inherit from BookingError."""
        assert issubclass(InvalidTicketCount, BookingError)
        assert issubclass(SeatsUnavailable, BookingError)
        assert issubclass(EventAlreadyStarted, BookingError)

    def test_book_tickets_success(self) -> None:
        """Creates a confirmed booking, snapshots total_price, and decrements seats."""
        user = UserFactory()
        event = EventFactory(ticket_price=Decimal("25.50"), seats_available=10)

        booking = book_tickets(user=user, event_id=event.id, tickets=3)

        assert booking.status == "confirmed"
        assert booking.user == user
        assert booking.event == event
        assert booking.tickets == 3
        assert booking.total_price == Decimal("76.50")
        assert booking.booked_at is not None
        event.refresh_from_db()
        assert event.seats_available == 7

    def test_book_all_remaining_seats_marks_event_sold_out(self) -> None:
        """Booking exact remaining seats leaves seats_available=0 and is_sold_out=True."""
        user = UserFactory()
        event = EventFactory(seats_available=4)

        booking = book_tickets(user=user, event_id=event.id, tickets=4)

        assert booking.tickets == 4
        event.refresh_from_db()
        assert event.seats_available == 0
        assert event.is_sold_out is True

    @pytest.mark.parametrize("bad_tickets", [0, -1, -5, 1.5, "2", True, False])
    def test_invalid_ticket_count_raises_and_changes_nothing(
        self, bad_tickets: object
    ) -> None:
        """Non-positive or non-int (including bool) ticket counts raise InvalidTicketCount."""
        user = UserFactory()
        event = EventFactory(seats_available=10)

        with pytest.raises(InvalidTicketCount):
            book_tickets(user=user, event_id=event.id, tickets=bad_tickets)  # type: ignore[arg-type]

        event.refresh_from_db()
        assert event.seats_available == 10
        assert Booking.objects.count() == 0

    def test_more_tickets_than_available_raises_seats_unavailable(self) -> None:
        """Requesting more seats than available raises SeatsUnavailable without side effects."""
        user = UserFactory()
        event = EventFactory(seats_available=2)

        with pytest.raises(SeatsUnavailable):
            book_tickets(user=user, event_id=event.id, tickets=3)

        event.refresh_from_db()
        assert event.seats_available == 2
        assert Booking.objects.count() == 0

    def test_sold_out_event_raises_seats_unavailable(self) -> None:
        """Booking a sold-out event raises SeatsUnavailable."""
        user = UserFactory()
        event = EventFactory(seats_available=0)

        with pytest.raises(SeatsUnavailable):
            book_tickets(user=user, event_id=event.id, tickets=1)

        assert Booking.objects.count() == 0

    def test_started_event_raises_event_already_started(self) -> None:
        """Booking an event with starts_at in the past raises EventAlreadyStarted."""
        user = UserFactory()
        event = EventFactory(
            starts_at=timezone.now() - timedelta(minutes=5),
            seats_available=10,
        )

        with pytest.raises(EventAlreadyStarted):
            book_tickets(user=user, event_id=event.id, tickets=1)

        event.refresh_from_db()
        assert event.seats_available == 10
        assert Booking.objects.count() == 0

    def test_unknown_event_raises_does_not_exist(self) -> None:
        """Unknown event_id raises Event.DoesNotExist."""
        user = UserFactory()
        with pytest.raises(Event.DoesNotExist):
            book_tickets(user=user, event_id=999999, tickets=1)

    def test_price_snapshot_preserved_when_event_price_changes(self) -> None:
        """Changing event.ticket_price after booking does not alter booking.total_price."""
        user = UserFactory()
        event = EventFactory(ticket_price=Decimal("50.00"), seats_available=10)

        booking = book_tickets(user=user, event_id=event.id, tickets=2)
        event.ticket_price = Decimal("99.00")
        event.save()

        booking.refresh_from_db()
        assert booking.total_price == Decimal("100.00")
