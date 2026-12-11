"""Shared pytest fixtures for API tests."""

import pytest
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.tests.factories import UserFactory


def _authenticated_client(role: str) -> APIClient:
    """Create a user with the given role and return a JWT-authenticated APIClient."""
    user = UserFactory(role=role)
    token = RefreshToken.for_user(user).access_token
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.fixture
def anon_client() -> APIClient:
    """Return an unauthenticated DRF APIClient."""
    return APIClient()


@pytest.fixture
def user_api_client(db: object) -> APIClient:
    """Return an APIClient authenticated as a standard user."""
    return _authenticated_client(role="user")


@pytest.fixture
def admin_api_client(db: object) -> APIClient:
    """Return an APIClient authenticated as an admin user."""
    return _authenticated_client(role="admin")
