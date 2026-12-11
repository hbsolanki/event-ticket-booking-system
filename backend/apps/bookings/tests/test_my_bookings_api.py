"""API tests for listing current user's bookings (GET /api/bookings/me)."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.bookings.tests.factories import BookingFactory
from apps.users.tests.factories import UserFactory

MY_BOOKINGS_URL = "/api/bookings/me"


def _jwt_client_for(user: object) -> APIClient:
    """Return an APIClient authenticated via JWT for the given user."""
    token = RefreshToken.for_user(user).access_token  # type: ignore[arg-type]
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.mark.django_db
class TestMyBookingsAPI:
    """Tests for GET /api/bookings/me."""

    def test_anonymous_cannot_list_bookings(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.get(MY_BOOKINGS_URL)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_empty_bookings_returns_200_count_zero(self, user_api_client: APIClient) -> None:
        """User with no bookings receives 200 with count=0 and empty results."""
        response = user_api_client.get(MY_BOOKINGS_URL)

        assert response.status_code == status.HTTP_200_OK
        assert response.data["count"] == 0
        assert response.data["results"] == []

    def test_returns_only_own_bookings_newest_first_with_event_details(self) -> None:
        """Returns only logged-in user's bookings, newest first, including cancelled."""
        user = UserFactory()
        other_user = UserFactory()
        older = BookingFactory(user=user, status="confirmed")
        newer_cancelled = BookingFactory(user=user, status="cancelled")
        BookingFactory(user=other_user)

        client = _jwt_client_for(user)
        response = client.get(MY_BOOKINGS_URL)

        assert response.status_code == status.HTTP_200_OK
        assert {"count", "next", "previous", "results"}.issubset(response.data.keys())
        assert response.data["count"] == 2
        ids = [item["id"] for item in response.data["results"]]
        assert ids == [newer_cancelled.id, older.id]

        first = response.data["results"][0]
        assert {"id", "event", "tickets", "total_price", "status", "booked_at"}.issubset(
            first.keys()
        )
        assert first["status"] == "cancelled"
        assert {"id", "name", "venue", "starts_at", "code"}.issubset(first["event"].keys())

    def test_bookings_are_paginated(self) -> None:
        """Bookings list is paginated with default page size 10."""
        user = UserFactory()
        for _ in range(12):
            BookingFactory(user=user)

        client = _jwt_client_for(user)
        response = client.get(MY_BOOKINGS_URL)

        assert response.status_code == status.HTTP_200_OK
        assert response.data["count"] == 12
        assert response.data["next"] is not None
        assert len(response.data["results"]) == 10
