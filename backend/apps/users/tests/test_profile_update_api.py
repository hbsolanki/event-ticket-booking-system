"""API tests for profile update endpoint (PATCH /api/auth/me)."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.constants import MAX_NAME_LENGTH, ROLE_ADMIN, ROLE_USER
from apps.users.tests.factories import UserFactory

ME_URL = "/api/auth/me"


def _jwt_client_for(user: object) -> APIClient:
    """Return an APIClient authenticated via JWT for the given user."""
    token = RefreshToken.for_user(user).access_token  # type: ignore[arg-type]
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.mark.django_db
class TestProfileUpdateAPI:
    """Tests for PATCH /api/auth/me."""

    def test_anonymous_cannot_patch_me(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.patch(ME_URL, {"name": "New Name"}, format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_authenticated_user_updates_and_trims_name(self) -> None:
        """PATCH updates and trims name, returning id, email, name, and role."""
        user = UserFactory(email="alice@example.com", name="Alice", role=ROLE_USER)
        client = _jwt_client_for(user)

        response = client.patch(ME_URL, {"name": "  Alice Updated  "}, format="json")

        assert response.status_code == status.HTTP_200_OK
        assert response.data == {
            "id": user.id,
            "email": "alice@example.com",
            "name": "Alice Updated",
            "role": ROLE_USER,
        }
        user.refresh_from_db()
        assert user.name == "Alice Updated"

    def test_role_and_email_cannot_be_changed_via_patch(self) -> None:
        """Sending role or email leaves both unchanged while updating name."""
        user = UserFactory(email="bob@example.com", name="Bob", role=ROLE_USER)
        client = _jwt_client_for(user)

        response = client.patch(
            ME_URL,
            {"name": "Bob New", "role": ROLE_ADMIN, "email": "hacker@example.com"},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["role"] == ROLE_USER
        assert response.data["email"] == "bob@example.com"
        assert response.data["name"] == "Bob New"
        user.refresh_from_db()
        assert user.role == ROLE_USER
        assert user.email == "bob@example.com"

    @pytest.mark.parametrize("bad_name", ["", "   "])
    def test_empty_or_whitespace_name_returns_400(self, bad_name: str) -> None:
        """Empty or whitespace-only name is rejected under key 'name'."""
        user = UserFactory(name="Valid")
        client = _jwt_client_for(user)

        response = client.patch(ME_URL, {"name": bad_name}, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "name" in response.data

    def test_name_exceeding_max_length_returns_400(self) -> None:
        """Name longer than model max_length returns 400 under 'name'."""
        user = UserFactory(name="Valid")
        client = _jwt_client_for(user)

        response = client.patch(ME_URL, {"name": "A" * (MAX_NAME_LENGTH + 1)}, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "name" in response.data

    def test_put_and_delete_are_not_allowed(self, user_api_client: APIClient) -> None:
        """PUT and DELETE on /api/auth/me return 405 Method Not Allowed."""
        put_resp = user_api_client.put(ME_URL, {"name": "Nope"}, format="json")
        del_resp = user_api_client.delete(ME_URL)

        assert put_resp.status_code == status.HTTP_405_METHOD_NOT_ALLOWED
        assert del_resp.status_code == status.HTTP_405_METHOD_NOT_ALLOWED

    def test_admin_updates_only_own_name(self) -> None:
        """Admin patching /api/auth/me updates only their own user record."""
        other = UserFactory(email="other@example.com", name="Other User", role=ROLE_USER)
        admin = UserFactory(email="admin@example.com", name="Admin", role=ROLE_ADMIN)
        client = _jwt_client_for(admin)

        response = client.patch(ME_URL, {"name": "Admin Renamed"}, format="json")

        assert response.status_code == status.HTTP_200_OK
        admin.refresh_from_db()
        other.refresh_from_db()
        assert admin.name == "Admin Renamed"
        assert other.name == "Other User"
