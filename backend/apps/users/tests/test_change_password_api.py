"""API tests for password change endpoint (POST /api/auth/change-password)."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.constants import MIN_PASSWORD_LENGTH
from apps.users.tests.factories import UserFactory

CHANGE_PASSWORD_URL = "/api/auth/change-password"
LOGIN_URL = "/api/auth/login"


def _jwt_client_for(user: object) -> APIClient:
    """Return an APIClient authenticated via JWT for the given user."""
    token = RefreshToken.for_user(user).access_token  # type: ignore[arg-type]
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.mark.django_db
class TestChangePasswordAPI:
    """Tests for POST /api/auth/change-password."""

    def test_anonymous_cannot_change_password(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.post(
            CHANGE_PASSWORD_URL,
            {"current_password": "OldPassword1!", "new_password": "NewPassword1!"},
            format="json",
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_change_password_success_and_login_with_new_password(
        self, anon_client: APIClient
    ) -> None:
        """Valid password change returns 200, updates hash, and invalidates old password."""
        user = UserFactory(email="pwuser@example.com", password="OldPassword1!")
        client = _jwt_client_for(user)

        response = client.post(
            CHANGE_PASSWORD_URL,
            {"current_password": "OldPassword1!", "new_password": "NewPassword1!"},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        assert "detail" in response.data
        assert "OldPassword1!" not in str(response.data)
        assert "NewPassword1!" not in str(response.data)

        old_login = anon_client.post(
            LOGIN_URL,
            {"email": "pwuser@example.com", "password": "OldPassword1!"},
            format="json",
        )
        new_login = anon_client.post(
            LOGIN_URL,
            {"email": "pwuser@example.com", "password": "NewPassword1!"},
            format="json",
        )
        assert old_login.status_code == status.HTTP_401_UNAUTHORIZED
        assert new_login.status_code == status.HTTP_200_OK

    def test_wrong_current_password_returns_400(self) -> None:
        """Wrong current_password returns 400 under 'current_password' and keeps hash."""
        user = UserFactory(email="wrong@example.com", password="OldPassword1!")
        client = _jwt_client_for(user)

        response = client.post(
            CHANGE_PASSWORD_URL,
            {"current_password": "WrongPassword!", "new_password": "NewPassword1!"},
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "current_password" in response.data
        user.refresh_from_db()
        assert user.check_password("OldPassword1!")

    def test_short_new_password_returns_400(self) -> None:
        """new_password shorter than MIN_PASSWORD_LENGTH returns 400 under 'new_password'."""
        user = UserFactory(password="OldPassword1!")
        client = _jwt_client_for(user)
        short_pw = "a" * (MIN_PASSWORD_LENGTH - 1)

        response = client.post(
            CHANGE_PASSWORD_URL,
            {"current_password": "OldPassword1!", "new_password": short_pw},
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "new_password" in response.data

    def test_same_new_password_returns_400(self) -> None:
        """new_password equal to current_password returns 400 under 'new_password'."""
        user = UserFactory(password="SamePassword1!")
        client = _jwt_client_for(user)

        response = client.post(
            CHANGE_PASSWORD_URL,
            {"current_password": "SamePassword1!", "new_password": "SamePassword1!"},
            format="json",
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "new_password" in response.data

    @pytest.mark.parametrize(
        ("payload", "missing_key"),
        [
            ({"new_password": "NewPassword1!"}, "current_password"),
            ({"current_password": "OldPassword1!"}, "new_password"),
            ({}, "current_password"),
        ],
    )
    def test_missing_fields_return_400(
        self, payload: dict[str, str], missing_key: str
    ) -> None:
        """Missing required fields return 400 under the matching field key."""
        user = UserFactory(password="OldPassword1!")
        client = _jwt_client_for(user)

        response = client.post(CHANGE_PASSWORD_URL, payload, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert missing_key in response.data
