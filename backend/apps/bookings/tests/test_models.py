"""Unit tests for the Booking model."""

import pytest

from apps.bookings.models import Booking
from apps.bookings.tests.factories import BookingFactory


@pytest.mark.django_db
class TestBookingModel:
    """Tests for Booking fields, choices, string representation, and ordering."""

    def test_booking_defaults_and_status_choices(self) -> None:
        """Booking defaults status to 'confirmed' and exposes confirmed/cancelled choices."""
        booking = BookingFactory()
        assert booking.status == "confirmed"
        assert booking.booked_at is not None
        choices = dict(Booking._meta.get_field("status").choices)
        assert set(choices.keys()) == {"confirmed", "cancelled"}

    def test_booking_str(self) -> None:
        """str(booking) returns a non-empty descriptive string."""
        booking = BookingFactory()
        text = str(booking)
        assert booking.event.code in text or str(booking.id) in text

    def test_default_ordering_is_newest_first(self) -> None:
        """Default queryset ordering returns newest bookings first."""
        older = BookingFactory()
        newer = BookingFactory()
        assert list(Booking.objects.all()) == [newer, older]
