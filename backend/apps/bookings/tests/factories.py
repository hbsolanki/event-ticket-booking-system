"""Factories for booking tests."""

from decimal import Decimal

import factory

from apps.bookings.models import Booking
from apps.events.tests.factories import EventFactory
from apps.users.tests.factories import UserFactory


class BookingFactory(factory.django.DjangoModelFactory):
    """Factory for creating Booking instances in tests."""

    class Meta:
        model = Booking

    user = factory.SubFactory(UserFactory)
    event = factory.SubFactory(EventFactory)
    tickets = 2
    total_price = factory.LazyAttribute(lambda obj: obj.event.ticket_price * obj.tickets)
    status = "confirmed"
