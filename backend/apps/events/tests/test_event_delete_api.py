"""API tests for deleting an event (DELETE /api/events/{id})."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.models import Event
from apps.events.tests.factories import EventFactory


@pytest.mark.django_db
class TestEventDeleteAPI:
    """Tests for DELETE /api/events/{id}."""

    def test_admin_can_delete_event(self, admin_api_client: APIClient) -> None:
        """Admin receives 204 and the event is removed from the database."""
        event = EventFactory()
        response = admin_api_client.delete(f"/api/events/{event.id}")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert Event.objects.filter(id=event.id).exists() is False

    def test_normal_user_cannot_delete_event(self, user_api_client: APIClient) -> None:
        """Non-admin authenticated user receives 403."""
        event = EventFactory()
        response = user_api_client.delete(f"/api/events/{event.id}")
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_anonymous_cannot_delete_event(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        event = EventFactory()
        response = anon_client.delete(f"/api/events/{event.id}")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_delete_unknown_event_returns_404(self, admin_api_client: APIClient) -> None:
        """Unknown event id returns 404."""
        response = admin_api_client.delete("/api/events/999999")
        assert response.status_code == status.HTTP_404_NOT_FOUND
