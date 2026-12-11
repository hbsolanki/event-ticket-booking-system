"""Read queries (selectors) for events."""

from django.db.models import QuerySet
from django.utils import timezone

from apps.events.models import Event


def get_upcoming_events() -> QuerySet[Event]:
    """Return upcoming events ordered ascending by start time."""
    return Event.objects.filter(starts_at__gt=timezone.now()).order_by("starts_at")
