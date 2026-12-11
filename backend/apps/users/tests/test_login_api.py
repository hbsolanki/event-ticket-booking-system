"""API tests for user login endpoint."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.users.tests.factories import UserFactory

LOGIN_URL = "/api/auth/login"


@pytest.mark.django_db
class TestLoginAPI:
    """Tests for POST /api/auth/login."""

    def test_login_success_returns_access_and_refresh_tokens(self) -> None:
        """Valid credentials return 200 with JWT access and refresh tokens."""
        UserFactory(email="alice@example.com", password="ValidPassword123!")
        client = APIClient()
        response = client.post(
            LOGIN_URL,
            data={"email": "alice@example.com", "password": "ValidPassword123!"},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.data
        assert "refresh" in response.data

    def test_login_wrong_password_returns_401(self) -> None:
        """Incorrect password returns 401 Unauthorized."""
        UserFactory(email="alice@example.com", password="ValidPassword123!")
        client = APIClient()
        response = client.post(
            LOGIN_URL,
            data={"email": "alice@example.com", "password": "WrongPassword!"},
            format="json",
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_unknown_email_returns_401(self) -> None:
        """Unknown email returns 401 Unauthorized."""
        client = APIClient()
        response = client.post(
            LOGIN_URL,
            data={"email": "nobody@example.com", "password": "SomePassword123!"},
            format="json",
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    @pytest.mark.parametrize(
        "payload",
        [
            {"email": "alice@example.com"},
            {"password": "ValidPassword123!"},
            {},
        ],
    )
    def test_login_missing_field_returns_400(self, payload: dict[str, str]) -> None:
        """Missing email or password returns 400 Bad Request."""
        client = APIClient()
        response = client.post(LOGIN_URL, data=payload, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
