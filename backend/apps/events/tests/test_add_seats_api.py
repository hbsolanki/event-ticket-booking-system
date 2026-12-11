"""API tests for adding seats to an event (POST /api/events/{id}/add-seats)."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory


@pytest.mark.django_db
class TestAddSeatsAPI:
    """Tests for POST /api/events/{id}/add-seats."""

    def test_admin_can_add_seats(self, admin_api_client: APIClient) -> None:
        """Admin receives 200 with EventSerializer fields and updated seats in DB."""
        event = EventFactory(seats_available=10)

        response = admin_api_client.post(
            f"/api/events/{event.id}/add-seats",
            data={"seats": 50},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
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
        assert response.data["seats_available"] == 60
        event.refresh_from_db()
        assert event.seats_available == 60

    def test_anonymous_cannot_add_seats(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        event = EventFactory()
        response = anon_client.post(
            f"/api/events/{event.id}/add-seats",
            data={"seats": 50},
            format="json",
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_normal_user_cannot_add_seats(self, user_api_client: APIClient) -> None:
        """Non-admin authenticated user receives 403."""
        event = EventFactory()
        response = user_api_client.post(
            f"/api/events/{event.id}/add-seats",
            data={"seats": 50},
            format="json",
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_unknown_event_returns_404(self, admin_api_client: APIClient) -> None:
        """Unknown event id returns 404."""
        response = admin_api_client.post(
            "/api/events/999999/add-seats",
            data={"seats": 50},
            format="json",
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND

    @pytest.mark.parametrize(
        "payload",
        [
            {},
            {"seats": 0},
            {"seats": -5},
            {"seats": 1.5},
            {"seats": "abc"},
        ],
    )
    def test_invalid_seats_returns_400_under_seats_key(
        self, admin_api_client: APIClient, payload: dict[str, object]
    ) -> None:
        """Missing or invalid seats payload returns 400 under 'seats' without modifying DB."""
        event = EventFactory(seats_available=20)
        response = admin_api_client.post(
            f"/api/events/{event.id}/add-seats",
            data=payload,
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "seats" in response.data
        event.refresh_from_db()
        assert event.seats_available == 20

    def test_started_event_returns_400_under_detail(
        self, admin_api_client: APIClient
    ) -> None:
        """Adding seats to an already-started event returns 400 under 'detail'."""
        event = EventFactory(
            starts_at=timezone.now() - timedelta(hours=1),
            seats_available=10,
        )
        response = admin_api_client.post(
            f"/api/events/{event.id}/add-seats",
            data={"seats": 50},
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "detail" in response.data

    def test_add_seats_does_not_clash_with_other_event_routes(
        self, admin_api_client: APIClient
    ) -> None:
        """List, retrieve, search, book, and add-seats routes all resolve cleanly."""
        event = EventFactory(seats_available=10)
        assert admin_api_client.get("/api/events").status_code == status.HTTP_200_OK
        assert admin_api_client.get(f"/api/events/{event.id}").status_code == status.HTTP_200_OK
        assert admin_api_client.get("/api/events/search").status_code == status.HTTP_200_OK
        assert (
            admin_api_client.post(
                f"/api/events/{event.id}/book", data={"tickets": 1}, format="json"
            ).status_code
            == status.HTTP_201_CREATED
        )
        assert (
            admin_api_client.post(
                f"/api/events/{event.id}/add-seats", data={"seats": 5}, format="json"
            ).status_code
            == status.HTTP_200_OK
        )
