"""Factories for event tests."""

from datetime import timedelta
from decimal import Decimal

import factory
from django.utils import timezone

from apps.events.models import Event


class EventFactory(factory.django.DjangoModelFactory):
    """Factory for creating Event instances in tests."""

    class Meta:
        model = Event

    code = factory.Sequence(lambda n: f"EVT{n + 1:03d}")
    name = factory.Sequence(lambda n: f"Sample Event {n + 1}")
    venue = "Main Auditorium"
    category = "concert"
    starts_at = factory.LazyFunction(lambda: timezone.now() + timedelta(days=7))
    ticket_price = Decimal("49.99")
    seats_available = 100
