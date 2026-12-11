"""Tests for CORS headers configuration."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient


@pytest.mark.django_db
class TestCORSHeaders:
    """Tests for CORS Access-Control-Allow-Origin headers."""

    def test_allowed_origin_receives_cors_header_even_on_401(
        self, anon_client: APIClient
    ) -> None:
        """Allowed frontend origin receives Access-Control-Allow-Origin header."""
        response = anon_client.get(
            "/api/events",
            HTTP_ORIGIN="http://localhost:5173",
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED
        assert response.headers.get("Access-Control-Allow-Origin") == "http://localhost:5173"

    def test_disallowed_origin_does_not_receive_cors_header(
        self, anon_client: APIClient
    ) -> None:
        """Disallowed origin does not receive Access-Control-Allow-Origin header."""
        response = anon_client.get(
            "/api/events",
            HTTP_ORIGIN="http://evil.example.com",
        )

        assert "Access-Control-Allow-Origin" not in response.headers
