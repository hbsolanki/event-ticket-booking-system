"""Read queries (selectors) for events."""

from collections.abc import Mapping
from typing import Any

from django.db.models import QuerySet
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.events.filters import EventSearchFilter
from apps.events.models import Event


def get_upcoming_events() -> QuerySet[Event]:
    """Return upcoming events ordered ascending by start time."""
    return Event.objects.filter(starts_at__gt=timezone.now()).order_by("starts_at")


def search_upcoming_events(params: Mapping[str, Any]) -> QuerySet[Event]:
    """Filter upcoming events using EventSearchFilter and raise 400 on invalid params."""
    filterset = EventSearchFilter(data=params, queryset=get_upcoming_events())
    if not filterset.is_valid():
        raise ValidationError(filterset.errors)
    return filterset.qs
