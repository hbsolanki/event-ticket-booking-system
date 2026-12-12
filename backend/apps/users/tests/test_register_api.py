"""API tests for user registration endpoint."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.users.models import User
from apps.users.tests.factories import UserFactory

REGISTER_URL = "/api/auth/register"


@pytest.mark.django_db
class TestRegisterAPI:
    """Tests for POST /api/auth/register."""

    def test_register_success_with_optional_name(self) -> None:
        """Valid payload returns 201 with id and email, never password."""
        client = APIClient()
        payload = {
            "email": "newuser@example.com",
            "password": "StrongPassword123!",
            "name": "New User",
        }
        response = client.post(REGISTER_URL, data=payload, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        assert "id" in response.data
        assert response.data["email"] == "newuser@example.com"
        assert "password" not in response.data

    def test_register_success_without_name(self) -> None:
        """Name is optional during registration."""
        client = APIClient()
        payload = {
            "email": "noname@example.com",
            "password": "StrongPassword123!",
        }
        response = client.post(REGISTER_URL, data=payload, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["email"] == "noname@example.com"
        assert "password" not in response.data

    @pytest.mark.parametrize(
        "payload",
        [
            {"password": "StrongPassword123!"},
            {"email": "not-an-email", "password": "StrongPassword123!"},
            {"email": "valid@example.com"},
            {"email": "valid@example.com", "password": "short"},
        ],
    )
    def test_register_invalid_payload_returns_400(self, payload: dict[str, str]) -> None:
        """Missing/invalid email or missing/short (<8) password returns 400."""
        client = APIClient()
        response = client.post(REGISTER_URL, data=payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_duplicate_email_case_insensitive_returns_400(self) -> None:
        """Duplicate email differing only in case returns 400 with a clear message."""
        UserFactory(email="existing@example.com")
        client = APIClient()
        payload = {
            "email": "EXISTING@example.com",
            "password": "StrongPassword123!",
        }
        response = client.post(REGISTER_URL, data=payload, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "email" in response.data

    def test_register_cannot_escalate_role_to_admin(self) -> None:
        """Sending role='admin' on registration must still create a 'user'."""
        client = APIClient()
        payload = {
            "email": "attacker@example.com",
            "password": "StrongPassword123!",
            "role": "admin",
        }
        response = client.post(REGISTER_URL, data=payload, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        created_user = User.objects.get(email="attacker@example.com")
        assert created_user.role == "user"
        assert created_user.is_admin is False
