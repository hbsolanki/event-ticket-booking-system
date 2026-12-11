"""Unit tests for the Event model."""

from datetime import timedelta

import pytest
from django.db import IntegrityError
from django.utils import timezone

from apps.events.models import Event
from apps.events.tests.factories import EventFactory


@pytest.mark.django_db
class TestEventModel:
    """Tests for Event model properties, constraints, and categories."""

    def test_str_includes_code_and_name(self) -> None:
        """str(event) includes the event code and name."""
        event = EventFactory(code="ROCK2026", name="Rock Night")
        text = str(event)
        assert "ROCK2026" in text
        assert "Rock Night" in text

    def test_code_is_unique_at_db_level(self) -> None:
        """Creating two events with the same code raises IntegrityError."""
        EventFactory(code="CONF01")
        with pytest.raises(IntegrityError):
            EventFactory(code="CONF01")

    def test_has_started_property(self) -> None:
        """has_started is True when starts_at <= now and False when in the future."""
        now = timezone.now()
        past_event = EventFactory(starts_at=now - timedelta(minutes=1))
        boundary_event = EventFactory(starts_at=now)
        future_event = EventFactory(starts_at=now + timedelta(hours=1))

        assert past_event.has_started is True
        assert boundary_event.has_started is True
        assert future_event.has_started is False

    def test_is_sold_out_property(self) -> None:
        """is_sold_out is True only when seats_available == 0."""
        sold_out_event = EventFactory(seats_available=0)
        available_event = EventFactory(seats_available=5)

        assert sold_out_event.is_sold_out is True
        assert available_event.is_sold_out is False

    def test_category_choices(self) -> None:
        """Event supports the 4 required categories."""
        choices = dict(Event._meta.get_field("category").choices)
        assert set(choices.keys()) == {"concert", "conference", "sports", "theatre"}
