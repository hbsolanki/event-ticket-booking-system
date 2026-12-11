"""API tests for retrieving an event (GET /api/events/{id})."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory


@pytest.mark.django_db
class TestEventRetrieveAPI:
    """Tests for GET /api/events/{id}."""

    def test_authenticated_user_can_retrieve_event(self, user_api_client: APIClient) -> None:
        """Authenticated user receives 200 with the event details."""
        event = EventFactory()
        response = user_api_client.get(f"/api/events/{event.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["id"] == event.id
        assert response.data["code"] == event.code

    def test_anonymous_cannot_retrieve_event(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        event = EventFactory()
        response = anon_client.get(f"/api/events/{event.id}")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_retrieve_unknown_event_returns_404(self, user_api_client: APIClient) -> None:
        """Unknown event id returns 404."""
        response = user_api_client.get("/api/events/999999")
        assert response.status_code == status.HTTP_404_NOT_FOUND
