"""Tests for OpenAPI schema and Swagger UI documentation endpoints."""

import pytest
from rest_framework import status
from rest_framework.test import APIClient


@pytest.mark.django_db
class TestAPIDocsEndpoints:
    """Tests for /api/schema/ and /api/docs/."""

    def test_schema_endpoint_is_public_and_returns_200(self, anon_client: APIClient) -> None:
        """GET /api/schema/ returns 200 without authentication."""
        response = anon_client.get("/api/schema/")
        assert response.status_code == status.HTTP_200_OK

    def test_swagger_docs_endpoint_is_public_and_returns_200(
        self, anon_client: APIClient
    ) -> None:
        """GET /api/docs/ returns 200 without authentication."""
        response = anon_client.get("/api/docs/")
        assert response.status_code == status.HTTP_200_OK
