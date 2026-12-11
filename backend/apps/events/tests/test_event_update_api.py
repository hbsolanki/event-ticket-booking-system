"""API tests for updating an event (PUT /api/events/{id})."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory


def _update_payload(**overrides: object) -> dict[str, object]:
    """Build a full PUT payload for updating an event."""
    payload: dict[str, object] = {
        "code": "UPD001",
        "name": "Updated Event",
        "venue": "Grand Hall",
        "category": "conference",
        "starts_at": (timezone.now() + timedelta(days=14)).isoformat(),
        "ticket_price": "99.50",
        "seats_available": 999,
    }
    payload.update(overrides)
    return payload


@pytest.mark.django_db
class TestEventUpdateAPI:
    """Tests for PUT /api/events/{id}."""

    def test_admin_can_update_event_and_seats_available_is_ignored(
        self, admin_api_client: APIClient
    ) -> None:
        """Admin receives 200 on full update, while seats_available remains unchanged."""
        event = EventFactory(code="ORIG01", seats_available=50)
        payload = _update_payload(code="NEW01", seats_available=500)

        response = admin_api_client.put(f"/api/events/{event.id}", data=payload, format="json")

        assert response.status_code == status.HTTP_200_OK
        event.refresh_from_db()
        assert event.code == "NEW01"
        assert event.name == "Updated Event"
        assert event.seats_available == 50

    def test_admin_can_update_event_keeping_its_own_code(
        self, admin_api_client: APIClient
    ) -> None:
        """Keeping the event's own code (even with different casing) returns 200."""
        event = EventFactory(code="SAME01")
        payload = _update_payload(code="same01")

        response = admin_api_client.put(f"/api/events/{event.id}", data=payload, format="json")
        assert response.status_code == status.HTTP_200_OK

    def test_update_with_another_events_code_returns_400(
        self, admin_api_client: APIClient
    ) -> None:
        """Using a code belonging to another event returns 400."""
        EventFactory(code="TAKEN01")
        event = EventFactory(code="MINE01")
        payload = _update_payload(code="taken01")

        response = admin_api_client.put(f"/api/events/{event.id}", data=payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "code" in response.data

    def test_anonymous_cannot_update_event(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        event = EventFactory()
        response = anon_client.put(
            f"/api/events/{event.id}", data=_update_payload(), format="json"
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_normal_user_cannot_update_event(self, user_api_client: APIClient) -> None:
        """Non-admin authenticated user receives 403."""
        event = EventFactory()
        response = user_api_client.put(
            f"/api/events/{event.id}", data=_update_payload(), format="json"
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_update_unknown_event_returns_404(self, admin_api_client: APIClient) -> None:
        """Unknown event id returns 404."""
        response = admin_api_client.put(
            "/api/events/999999", data=_update_payload(), format="json"
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND
