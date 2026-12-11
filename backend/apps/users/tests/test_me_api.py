"""API tests for current-user endpoint (GET /api/auth/me)."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.tests.factories import UserFactory

ME_URL = "/api/auth/me"


def _jwt_client_for(user: object) -> APIClient:
    """Return an APIClient authenticated via JWT for the given user."""
    token = RefreshToken.for_user(user).access_token  # type: ignore[arg-type]
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.mark.django_db
class TestMeAPI:
    """Tests for GET /api/auth/me."""

    def test_anonymous_cannot_access_me(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.get(ME_URL)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_normal_user_receives_profile_without_password(self) -> None:
        """Authenticated normal user receives id, email, name, role='user' and never password."""
        user = UserFactory(email="normal@example.com", name="Normal User", role="user")
        client = _jwt_client_for(user)

        response = client.get(ME_URL)

        assert response.status_code == status.HTTP_200_OK
        assert response.data == {
            "id": user.id,
            "email": "normal@example.com",
            "name": "Normal User",
            "role": "user",
        }
        assert "password" not in response.data

    def test_admin_user_receives_admin_role(self) -> None:
        """Authenticated admin user receives role='admin'."""
        admin = UserFactory(email="boss@example.com", name="Boss", role="admin")
        client = _jwt_client_for(admin)

        response = client.get(ME_URL)

        assert response.status_code == status.HTTP_200_OK
        assert response.data["role"] == "admin"
