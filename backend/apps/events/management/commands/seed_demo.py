"""Management command to seed demo users and upcoming events idempotently."""

import os
from datetime import timedelta
from decimal import Decimal
from typing import Any

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.events.constants import EventCategory
from apps.events.models import Event
from apps.users.constants import ROLE_ADMIN, ROLE_USER
from apps.users.models import User

DEMO_ADMIN_EMAIL = "admin@example.com"
DEMO_USER_EMAIL = "user@example.com"
DEFAULT_DEMO_ADMIN_PASSWORD = "AdminDemo123!"
DEFAULT_DEMO_USER_PASSWORD = "UserDemo123!"

DEMO_EVENTS: tuple[dict[str, Any], ...] = (
    {
        "code": "CONC001",
        "name": "Midnight Jazz Festival",
        "venue": "Blue Note Arena",
        "category": EventCategory.CONCERT,
        "days_ahead": 5,
        "ticket_price": Decimal("49.00"),
        "seats_available": 120,
    },
    {
        "code": "CONC002",
        "name": "Symphony Under the Stars",
        "venue": "Grand Amphitheatre",
        "category": EventCategory.CONCERT,
        "days_ahead": 12,
        "ticket_price": Decimal("65.00"),
        "seats_available": 200,
    },
    {
        "code": "CONF001",
        "name": "PyCon Cloud Summit",
        "venue": "Tech Convention Center",
        "category": EventCategory.CONFERENCE,
        "days_ahead": 8,
        "ticket_price": Decimal("149.00"),
        "seats_available": 300,
    },
    {
        "code": "CONF002",
        "name": "AI Engineering Forum",
        "venue": "Innovation Hall",
        "category": EventCategory.CONFERENCE,
        "days_ahead": 18,
        "ticket_price": Decimal("199.00"),
        "seats_available": 150,
    },
    {
        "code": "SPRT001",
        "name": "Championship Finals",
        "venue": "National Stadium",
        "category": EventCategory.SPORTS,
        "days_ahead": 10,
        "ticket_price": Decimal("85.00"),
        "seats_available": 500,
    },
    {
        "code": "SPRT002",
        "name": "City Marathon Expo",
        "venue": "Olympic Park",
        "category": EventCategory.SPORTS,
        "days_ahead": 22,
        "ticket_price": Decimal("35.00"),
        "seats_available": 250,
    },
    {
        "code": "THTR001",
        "name": "Hamlet Modern Staging",
        "venue": "Royal Playhouse",
        "category": EventCategory.THEATRE,
        "days_ahead": 7,
        "ticket_price": Decimal("55.00"),
        "seats_available": 90,
    },
    {
        "code": "THTR002",
        "name": "The Phantom Encore",
        "venue": "Lyric Opera House",
        "category": EventCategory.THEATRE,
        "days_ahead": 15,
        "ticket_price": Decimal("79.00"),
        "seats_available": 140,
    },
)


class Command(BaseCommand):
    """Seed demo admin/user accounts and upcoming events idempotently."""

    help = "Create demo admin, user, and upcoming events if they do not exist."

    def handle(self, *args: Any, **options: Any) -> None:
        """Execute the seed command."""
        admin_password = os.environ.get("DEMO_ADMIN_PASSWORD", DEFAULT_DEMO_ADMIN_PASSWORD)
        user_password = os.environ.get("DEMO_USER_PASSWORD", DEFAULT_DEMO_USER_PASSWORD)

        self._upsert_user(
            email=DEMO_ADMIN_EMAIL,
            password=admin_password,
            name="Demo Admin",
            role=ROLE_ADMIN,
            is_staff=True,
            is_superuser=True,
        )
        self._upsert_user(
            email=DEMO_USER_EMAIL,
            password=user_password,
            name="Demo User",
            role=ROLE_USER,
            is_staff=False,
            is_superuser=False,
        )

        now = timezone.now()
        for spec in DEMO_EVENTS:
            Event.objects.update_or_create(
                code=spec["code"],
                defaults={
                    "name": spec["name"],
                    "venue": spec["venue"],
                    "category": spec["category"],
                    "starts_at": now + timedelta(days=spec["days_ahead"]),
                    "ticket_price": spec["ticket_price"],
                    "seats_available": spec["seats_available"],
                },
            )

        self.stdout.write(self.style.SUCCESS("Seeded demo users and upcoming events."))

    def _upsert_user(
        self,
        *,
        email: str,
        password: str,
        name: str,
        role: str,
        is_staff: bool,
        is_superuser: bool,
    ) -> None:
        """Create or update a demo user with the configured password and role."""
        user, _ = User.objects.get_or_create(
            email=email,
            defaults={
                "name": name,
                "role": role,
                "is_staff": is_staff,
                "is_superuser": is_superuser,
            },
        )
        user.name = name
        user.role = role
        user.is_staff = is_staff
        user.is_superuser = is_superuser
        user.set_password(password)
        user.save()
