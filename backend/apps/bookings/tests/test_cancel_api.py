"""API tests for cancelling a booking (POST /api/bookings/{id}/cancel)."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.bookings.tests.factories import BookingFactory
from apps.events.tests.factories import EventFactory
from apps.users.tests.factories import UserFactory


def _jwt_client_for(user: object) -> APIClient:
    """Return an APIClient authenticated via JWT for the given user."""
    token = RefreshToken.for_user(user).access_token  # type: ignore[arg-type]
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.mark.django_db
class TestCancelBookingAPI:
    """Tests for POST /api/bookings/{id}/cancel."""

    def test_owner_can_cancel_booking(self) -> None:
        """Owner receives 200 with status='cancelled' and seats are restored in DB."""
        user = UserFactory()
        event = EventFactory(seats_available=10)
        booking = BookingFactory(user=user, event=event, tickets=3, status="confirmed")
        client = _jwt_client_for(user)

        response = client.post(f"/api/bookings/{booking.id}/cancel")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "cancelled"
        event.refresh_from_db()
        assert event.seats_available == 13

    def test_anonymous_cannot_cancel_booking(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        booking = BookingFactory()
        response = anon_client.post(f"/api/bookings/{booking.id}/cancel")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_non_owner_receives_403_and_booking_stays_confirmed(self) -> None:
        """Another user receives 403 with 'detail' and booking remains confirmed."""
        owner = UserFactory()
        other_user = UserFactory()
        booking = BookingFactory(user=owner, status="confirmed")
        client = _jwt_client_for(other_user)

        response = client.post(f"/api/bookings/{booking.id}/cancel")

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "detail" in response.data
        booking.refresh_from_db()
        assert booking.status == "confirmed"

    def test_cancel_unknown_booking_returns_404(self, user_api_client: APIClient) -> None:
        """Unknown booking id returns 404."""
        response = user_api_client.post("/api/bookings/999999/cancel")
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_second_cancel_returns_400_under_detail(self) -> None:
        """Cancelling an already-cancelled booking returns 400 under 'detail'."""
        user = UserFactory()
        booking = BookingFactory(user=user, status="confirmed")
        client = _jwt_client_for(user)

        first = client.post(f"/api/bookings/{booking.id}/cancel")
        assert first.status_code == status.HTTP_200_OK

        second = client.post(f"/api/bookings/{booking.id}/cancel")
        assert second.status_code == status.HTTP_400_BAD_REQUEST
        assert "detail" in second.data

    def test_cancel_started_event_returns_400_under_detail(self) -> None:
        """Cancelling after event starts_at returns 400 under 'detail'."""
        user = UserFactory()
        event = EventFactory(starts_at=timezone.now() - timedelta(hours=1))
        booking = BookingFactory(user=user, event=event, status="confirmed")
        client = _jwt_client_for(user)

        response = client.post(f"/api/bookings/{booking.id}/cancel")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "detail" in response.data

    def test_cancelled_booking_remains_visible_in_my_bookings(self) -> None:
        """Cancelled booking still appears in GET /api/bookings/me with status='cancelled'."""
        user = UserFactory()
        booking = BookingFactory(user=user, status="confirmed")
        client = _jwt_client_for(user)

        cancel_response = client.post(f"/api/bookings/{booking.id}/cancel")
        assert cancel_response.status_code == status.HTTP_200_OK

        list_response = client.get("/api/bookings/me")
        assert list_response.status_code == status.HTTP_200_OK
        assert list_response.data["count"] == 1
        assert list_response.data["results"][0]["id"] == booking.id
        assert list_response.data["results"][0]["status"] == "cancelled"
