"""API tests for creating events (POST /api/events)."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory

EVENTS_URL = "/api/events"


def _valid_event_payload(**overrides: object) -> dict[str, object]:
    """Build a valid event creation payload."""
    payload: dict[str, object] = {
        "code": "CONC2026",
        "name": "Summer Concert",
        "venue": "City Arena",
        "category": "concert",
        "starts_at": (timezone.now() + timedelta(days=10)).isoformat(),
        "ticket_price": "75.00",
        "seats_available": 200,
    }
    payload.update(overrides)
    return payload


@pytest.mark.django_db
class TestEventCreateAPI:
    """Tests for POST /api/events."""

    def test_admin_can_create_event(self, admin_api_client: APIClient) -> None:
        """Admin receives 201 and all expected event fields."""
        response = admin_api_client.post(EVENTS_URL, data=_valid_event_payload(), format="json")

        assert response.status_code == status.HTTP_201_CREATED
        expected_keys = {
            "id",
            "code",
            "name",
            "venue",
            "category",
            "starts_at",
            "ticket_price",
            "seats_available",
            "has_started",
            "is_sold_out",
        }
        assert expected_keys.issubset(response.data.keys())
        assert response.data["code"] == "CONC2026"
        assert response.data["has_started"] is False
        assert response.data["is_sold_out"] is False

    def test_anonymous_cannot_create_event(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.post(EVENTS_URL, data=_valid_event_payload(), format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_normal_user_cannot_create_event(self, user_api_client: APIClient) -> None:
        """Non-admin authenticated user receives 403."""
        response = user_api_client.post(EVENTS_URL, data=_valid_event_payload(), format="json")
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_code_is_trimmed_and_uppercased_and_duplicate_is_case_insensitive(
        self, admin_api_client: APIClient
    ) -> None:
        """Code is stored trimmed+uppercase and duplicate check is case-insensitive."""
        first = admin_api_client.post(
            EVENTS_URL,
            data=_valid_event_payload(code="  rock99  "),
            format="json",
        )
        assert first.status_code == status.HTTP_201_CREATED
        assert first.data["code"] == "ROCK99"

        EventFactory(code="JAZZ01")
        duplicate = admin_api_client.post(
            EVENTS_URL,
            data=_valid_event_payload(code="  jazz01 "),
            format="json",
        )
        assert duplicate.status_code == status.HTTP_400_BAD_REQUEST
        assert "code" in duplicate.data

    @pytest.mark.parametrize(
        "overrides",
        [
            {"category": "invalid-category"},
            {"ticket_price": "-10.00"},
            {"seats_available": -1},
            {"starts_at": (timezone.now() - timedelta(hours=1)).isoformat()},
        ],
    )
    def test_invalid_field_values_return_400(
        self, admin_api_client: APIClient, overrides: dict[str, object]
    ) -> None:
        """Invalid category, negative price/seats, or past starts_at returns 400."""
        response = admin_api_client.post(
            EVENTS_URL,
            data=_valid_event_payload(**overrides),
            format="json",
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    @pytest.mark.parametrize(
        "missing_field",
        ["code", "name", "venue", "category", "starts_at", "ticket_price", "seats_available"],
    )
    def test_missing_required_field_returns_400(
        self, admin_api_client: APIClient, missing_field: str
    ) -> None:
        """Missing any required field returns 400."""
        payload = _valid_event_payload()
        payload.pop(missing_field)
        response = admin_api_client.post(EVENTS_URL, data=payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST
