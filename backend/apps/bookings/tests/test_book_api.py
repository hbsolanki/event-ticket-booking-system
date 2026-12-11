"""API tests for booking event tickets (POST /api/events/{id}/book)."""

from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory


@pytest.mark.django_db
class TestBookEventAPI:
    """Tests for POST /api/events/{id}/book."""

    def test_user_can_book_tickets(self, user_api_client: APIClient) -> None:
        """Normal user receives 201 and seats_available decreases in DB."""
        event = EventFactory(ticket_price=Decimal("30.00"), seats_available=10)

        response = user_api_client.post(
            f"/api/events/{event.id}/book",
            data={"tickets": 2},
            format="json",
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert {"id", "event", "tickets", "total_price", "status", "booked_at"}.issubset(
            response.data.keys()
        )
        assert response.data["event"] == event.id
        assert response.data["tickets"] == 2
        assert Decimal(str(response.data["total_price"])) == Decimal("60.00")
        assert response.data["status"] == "confirmed"
        event.refresh_from_db()
        assert event.seats_available == 8

    def test_admin_can_book_tickets(self, admin_api_client: APIClient) -> None:
        """Admin user can also book tickets."""
        event = EventFactory(seats_available=5)
        response = admin_api_client.post(
            f"/api/events/{event.id}/book",
            data={"tickets": 2},
            format="json",
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_anonymous_cannot_book_tickets(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        event = EventFactory()
        response = anon_client.post(
            f"/api/events/{event.id}/book",
            data={"tickets": 2},
            format="json",
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_unknown_event_returns_404(self, user_api_client: APIClient) -> None:
        """Booking an unknown event id returns 404."""
        response = user_api_client.post(
            "/api/events/999999/book",
            data={"tickets": 2},
            format="json",
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND

    @pytest.mark.parametrize(
        "payload",
        [
            {},
            {"tickets": 0},
            {"tickets": -2},
            {"tickets": 1.5},
            {"tickets": "abc"},
            {"tickets": 99},
        ],
    )
    def test_invalid_tickets_returns_400_under_tickets_key(
        self, user_api_client: APIClient, payload: dict[str, object]
    ) -> None:
        """Invalid or excessive ticket counts return 400 under 'tickets' without changing seats."""
        event = EventFactory(seats_available=5)
        response = user_api_client.post(
            f"/api/events/{event.id}/book",
            data=payload,
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "tickets" in response.data
        event.refresh_from_db()
        assert event.seats_available == 5

    def test_started_event_returns_400_under_detail_key(
        self, user_api_client: APIClient
    ) -> None:
        """Booking an already-started event returns 400 under 'detail'."""
        event = EventFactory(starts_at=timezone.now() - timedelta(hours=1), seats_available=10)
        response = user_api_client.post(
            f"/api/events/{event.id}/book",
            data={"tickets": 1},
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "detail" in response.data

    def test_same_user_can_make_two_bookings_for_same_event(
        self, user_api_client: APIClient
    ) -> None:
        """Same user can book the same event multiple times while seats remain."""
        event = EventFactory(seats_available=10)

        first = user_api_client.post(
            f"/api/events/{event.id}/book",
            data={"tickets": 2},
            format="json",
        )
        second = user_api_client.post(
            f"/api/events/{event.id}/book",
            data={"tickets": 3},
            format="json",
        )

        assert first.status_code == status.HTTP_201_CREATED
        assert second.status_code == status.HTTP_201_CREATED
        event.refresh_from_db()
        assert event.seats_available == 5
