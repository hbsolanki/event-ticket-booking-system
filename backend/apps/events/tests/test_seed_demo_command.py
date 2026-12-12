"""Tests for the seed_demo management command."""

import pytest
from django.core.management import call_command
from django.utils import timezone

from apps.events.models import Event
from apps.users.models import User


@pytest.mark.django_db
class TestSeedDemoCommand:
    """Tests for python manage.py seed_demo."""

    def test_seed_demo_creates_users_and_upcoming_events(
        self, monkeypatch: pytest.MonkeyPatch
    ) -> None:
        """seed_demo creates admin, user, and >= 8 upcoming events across all 4 categories."""
        monkeypatch.setenv("DEMO_ADMIN_PASSWORD", "CustomAdminPass123!")
        monkeypatch.setenv("DEMO_USER_PASSWORD", "CustomUserPass123!")

        call_command("seed_demo")

        admin = User.objects.get(email="admin@example.com")
        user = User.objects.get(email="user@example.com")
        assert admin.role == "admin"
        assert admin.check_password("CustomAdminPass123!") is True
        assert user.role == "user"
        assert user.check_password("CustomUserPass123!") is True

        events = Event.objects.all()
        assert events.count() >= 8
        assert set(events.values_list("category", flat=True)) == {
            "concert",
            "conference",
            "sports",
            "theatre",
        }
        now = timezone.now()
        assert all(event.starts_at > now for event in events)

    def test_seed_demo_is_idempotent(self) -> None:
        """Running seed_demo twice does not create duplicate users or events."""
        call_command("seed_demo")
        user_count = User.objects.count()
        event_count = Event.objects.count()

        call_command("seed_demo")

        assert User.objects.count() == user_count
        assert Event.objects.count() == event_count
