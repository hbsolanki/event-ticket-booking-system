"""API tests for JWT token refresh endpoint (POST /api/auth/refresh)."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.tests.factories import UserFactory

REFRESH_URL = "/api/auth/refresh"


@pytest.mark.django_db
class TestRefreshAPI:
    """Tests for POST /api/auth/refresh."""

    def test_valid_refresh_token_returns_new_access_token(self, anon_client: APIClient) -> None:
        """Valid refresh token returns 200 with a new access token."""
        user = UserFactory()
        refresh = str(RefreshToken.for_user(user))

        response = anon_client.post(REFRESH_URL, data={"refresh": refresh}, format="json")

        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.data

    def test_invalid_refresh_token_returns_401(self, anon_client: APIClient) -> None:
        """Invalid refresh token returns 401."""
        response = anon_client.post(
            REFRESH_URL, data={"refresh": "not-a-valid-jwt"}, format="json"
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_missing_refresh_token_returns_400(self, anon_client: APIClient) -> None:
        """Missing refresh token returns 400."""
        response = anon_client.post(REFRESH_URL, data={}, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST
