"""Read queries (selectors) for bookings."""

from typing import Any

from django.db.models import QuerySet

from apps.bookings.models import Booking


def get_user_bookings(user: Any) -> QuerySet[Booking]:
    """Return all bookings for a user with related event details, newest first."""
    return Booking.objects.filter(user=user).select_related("event")
