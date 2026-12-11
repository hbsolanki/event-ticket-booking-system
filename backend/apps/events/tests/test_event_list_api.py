"""API tests for listing events (GET /api/events)."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory

EVENTS_URL = "/api/events"


@pytest.mark.django_db
class TestEventListAPI:
    """Tests for GET /api/events."""

    def test_anonymous_cannot_list_events(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.get(EVENTS_URL)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_authenticated_user_can_list_upcoming_events_ordered_by_starts_at(
        self, user_api_client: APIClient
    ) -> None:
        """Returns only upcoming events ordered ascending by starts_at."""
        now = timezone.now()
        EventFactory(code="PAST01", starts_at=now - timedelta(days=1))
        later = EventFactory(code="LATER01", starts_at=now + timedelta(days=5))
        sooner = EventFactory(code="SOON01", starts_at=now + timedelta(days=2))

        response = user_api_client.get(EVENTS_URL)

        assert response.status_code == status.HTTP_200_OK
        codes = [item["code"] for item in response.data["results"]]
        assert codes == [sooner.code, later.code]

    def test_event_list_is_paginated_with_default_page_size_10(
        self, user_api_client: APIClient
    ) -> None:
        """Response includes count, next, previous, results with 10 items per page."""
        now = timezone.now()
        for idx in range(12):
            EventFactory(starts_at=now + timedelta(days=idx + 1))

        response = user_api_client.get(EVENTS_URL)

        assert response.status_code == status.HTTP_200_OK
        assert {"count", "next", "previous", "results"}.issubset(response.data.keys())
        assert response.data["count"] == 12
        assert response.data["next"] is not None
        assert response.data["previous"] is None
        assert len(response.data["results"]) == 10
