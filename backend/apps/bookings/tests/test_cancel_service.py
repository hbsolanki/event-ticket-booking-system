"""Unit tests for cancel_booking service."""

from datetime import timedelta

import pytest
from django.utils import timezone

from apps.bookings.exceptions import (
    BookingAlreadyCancelled,
    BookingError,
    EventAlreadyStarted,
    NotBookingOwner,
)
from apps.bookings.models import Booking
from apps.bookings.services import book_tickets, cancel_booking
from apps.bookings.tests.factories import BookingFactory
from apps.events.tests.factories import EventFactory
from apps.users.tests.factories import UserFactory


@pytest.mark.django_db
class TestCancelBookingService:
    """Tests for cancel_booking(user, booking_id)."""

    def test_exception_hierarchy(self) -> None:
        """NotBookingOwner and BookingAlreadyCancelled inherit from BookingError."""
        assert issubclass(NotBookingOwner, BookingError)
        assert issubclass(BookingAlreadyCancelled, BookingError)

    def test_cancel_booking_success_restores_seats(self) -> None:
        """Cancelling sets status='cancelled' and increases event.seats_available."""
        user = UserFactory()
        event = EventFactory(seats_available=10)
        booking = BookingFactory(user=user, event=event, tickets=3, status="confirmed")

        cancelled = cancel_booking(user=user, booking_id=booking.id)

        assert cancelled.status == "cancelled"
        event.refresh_from_db()
        assert event.seats_available == 13

    def test_cancel_sold_out_event_booking_makes_event_available(self) -> None:
        """Cancelling on a sold-out event restores seats and clears is_sold_out."""
        user = UserFactory()
        event = EventFactory(seats_available=0)
        booking = BookingFactory(user=user, event=event, tickets=4, status="confirmed")

        cancel_booking(user=user, booking_id=booking.id)

        event.refresh_from_db()
        assert event.seats_available == 4
        assert event.is_sold_out is False

    def test_non_owner_cannot_cancel_booking(self) -> None:
        """Another user (including an admin) raises NotBookingOwner without changes."""
        owner = UserFactory()
        other_user = UserFactory()
        admin_user = UserFactory(role="admin")
        event = EventFactory(seats_available=10)
        booking = BookingFactory(user=owner, event=event, tickets=2, status="confirmed")

        for actor in (other_user, admin_user):
            with pytest.raises(NotBookingOwner):
                cancel_booking(user=actor, booking_id=booking.id)

        booking.refresh_from_db()
        event.refresh_from_db()
        assert booking.status == "confirmed"
        assert event.seats_available == 10

    def test_cancel_already_cancelled_raises_and_does_not_double_restore_seats(self) -> None:
        """Cancelling twice raises BookingAlreadyCancelled and does not increment seats."""
        user = UserFactory()
        event = EventFactory(seats_available=10)
        booking = BookingFactory(user=user, event=event, tickets=3, status="cancelled")

        with pytest.raises(BookingAlreadyCancelled):
            cancel_booking(user=user, booking_id=booking.id)

        event.refresh_from_db()
        assert event.seats_available == 10

    def test_cancel_started_event_raises_event_already_started(self) -> None:
        """Cancelling a booking for a started event raises EventAlreadyStarted."""
        user = UserFactory()
        event = EventFactory(
            starts_at=timezone.now() - timedelta(minutes=10),
            seats_available=10,
        )
        booking = BookingFactory(user=user, event=event, tickets=2, status="confirmed")

        with pytest.raises(EventAlreadyStarted):
            cancel_booking(user=user, booking_id=booking.id)

        booking.refresh_from_db()
        event.refresh_from_db()
        assert booking.status == "confirmed"
        assert event.seats_available == 10

    def test_cancel_unknown_booking_raises_does_not_exist(self) -> None:
        """Unknown booking_id raises Booking.DoesNotExist."""
        user = UserFactory()
        with pytest.raises(Booking.DoesNotExist):
            cancel_booking(user=user, booking_id=999999)

    def test_user_can_book_same_event_again_after_cancelling(self) -> None:
        """After cancelling, the same user can create a new booking for the same event."""
        user = UserFactory()
        event = EventFactory(seats_available=5)
        first = book_tickets(user=user, event_id=event.id, tickets=5)

        cancel_booking(user=user, booking_id=first.id)
        second = book_tickets(user=user, event_id=event.id, tickets=2)

        assert second.status == "confirmed"
        event.refresh_from_db()
        assert event.seats_available == 3
