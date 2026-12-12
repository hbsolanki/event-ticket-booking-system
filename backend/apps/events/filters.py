"""FilterSet for searching upcoming events."""

from datetime import date, datetime, time
from typing import Any

import django_filters
from django import forms
from django.core.validators import MinValueValidator
from django.db.models import QuerySet
from django.utils import timezone

from apps.events.constants import (
    ERROR_DATE_RANGE_INVALID,
    ERROR_PRICE_RANGE_INVALID,
    FILTER_PARAM_CATEGORY,
    FILTER_PARAM_DATE_FROM,
    FILTER_PARAM_DATE_TO,
    FILTER_PARAM_MAX_PRICE,
    FILTER_PARAM_MIN_PRICE,
    FILTER_PARAM_NAME,
    FILTER_PARAM_VENUE,
    MIN_TICKET_PRICE,
    EventCategory,
)
from apps.events.models import Event


def _aware_day_boundary(target_date: date, boundary: time) -> datetime:
    """Combine a date and boundary time into a timezone-aware datetime."""
    return timezone.make_aware(
        datetime.combine(target_date, boundary),
        timezone.get_current_timezone(),
    )


class EventSearchForm(forms.Form):
    """Form for cross-field validation of event search filters."""

    def clean(self) -> dict[str, Any]:
        """Validate that date_from <= date_to and min_price <= max_price."""
        cleaned_data = super().clean() or {}
        date_from = cleaned_data.get(FILTER_PARAM_DATE_FROM)
        date_to = cleaned_data.get(FILTER_PARAM_DATE_TO)
        if date_from and date_to and date_from > date_to:
            self.add_error(FILTER_PARAM_DATE_FROM, ERROR_DATE_RANGE_INVALID)

        min_price = cleaned_data.get(FILTER_PARAM_MIN_PRICE)
        max_price = cleaned_data.get(FILTER_PARAM_MAX_PRICE)
        if min_price is not None and max_price is not None and min_price > max_price:
            self.add_error(FILTER_PARAM_MIN_PRICE, ERROR_PRICE_RANGE_INVALID)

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
            FILTER_PARAM_NAME,
            FILTER_PARAM_VENUE,
            FILTER_PARAM_CATEGORY,
            FILTER_PARAM_DATE_FROM,
            FILTER_PARAM_DATE_TO,
            FILTER_PARAM_MIN_PRICE,
            FILTER_PARAM_MAX_PRICE,
        ]

    def filter_date_from(
        self, queryset: QuerySet[Event], name: str, value: date
    ) -> QuerySet[Event]:
        """Filter events starting on or after the beginning of date_from."""
        return queryset.filter(starts_at__gte=_aware_day_boundary(value, time.min))

    def filter_date_to(self, queryset: QuerySet[Event], name: str, value: date) -> QuerySet[Event]:
        """Filter events starting on or before the end of date_to."""
        return queryset.filter(starts_at__lte=_aware_day_boundary(value, time.max))
