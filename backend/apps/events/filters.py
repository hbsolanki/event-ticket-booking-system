"""FilterSet for searching upcoming events."""

from datetime import datetime, time
from typing import Any

import django_filters
from django import forms
from django.core.validators import MinValueValidator
from django.db.models import QuerySet
from django.utils import timezone

from apps.events.constants import MIN_TICKET_PRICE, EventCategory
from apps.events.models import Event


class EventSearchForm(forms.Form):
    """Form for cross-field validation of event search filters."""

    def clean(self) -> dict[str, Any]:
        """Validate that date_from <= date_to and min_price <= max_price."""
        cleaned_data = super().clean() or {}
        date_from = cleaned_data.get("date_from")
        date_to = cleaned_data.get("date_to")
        if date_from and date_to and date_from > date_to:
            self.add_error("date_from", "date_from cannot be later than date_to.")

        min_price = cleaned_data.get("min_price")
        max_price = cleaned_data.get("max_price")
        if min_price is not None and max_price is not None and min_price > max_price:
            self.add_error("min_price", "min_price cannot be greater than max_price.")

        return cleaned_data


class EventSearchFilter(django_filters.FilterSet):
    """FilterSet for filtering upcoming events by name, venue, category, date, and price."""

    name = django_filters.CharFilter(field_name="name", lookup_expr="icontains")
    venue = django_filters.CharFilter(field_name="venue", lookup_expr="icontains")
    category = django_filters.ChoiceFilter(field_name="category", choices=EventCategory.choices)
    date_from = django_filters.DateFilter(method="filter_date_from")
    date_to = django_filters.DateFilter(method="filter_date_to")
    min_price = django_filters.NumberFilter(
        field_name="ticket_price",
        lookup_expr="gte",
        validators=[MinValueValidator(MIN_TICKET_PRICE)],
    )
    max_price = django_filters.NumberFilter(
        field_name="ticket_price",
        lookup_expr="lte",
        validators=[MinValueValidator(MIN_TICKET_PRICE)],
    )

    class Meta:
        """FilterSet metadata."""

        model = Event
        form = EventSearchForm
        fields = [
            "name",
            "venue",
            "category",
            "date_from",
            "date_to",
            "min_price",
            "max_price",
        ]

    def filter_date_from(self, queryset: QuerySet[Event], name: str, value: Any) -> QuerySet[Event]:
        """Filter events starting on or after the beginning of date_from."""
        start_dt = timezone.make_aware(
            datetime.combine(value, time.min),
            timezone.get_current_timezone(),
        )
        return queryset.filter(starts_at__gte=start_dt)

    def filter_date_to(self, queryset: QuerySet[Event], name: str, value: Any) -> QuerySet[Event]:
        """Filter events starting on or before the end of date_to."""
        end_dt = timezone.make_aware(
            datetime.combine(value, time.max),
            timezone.get_current_timezone(),
        )
        return queryset.filter(starts_at__lte=end_dt)
