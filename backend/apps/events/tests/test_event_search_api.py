"""API tests for searching and filtering events (GET /api/events/search)."""

from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from apps.events.tests.factories import EventFactory

SEARCH_URL = "/api/events/search"


@pytest.mark.django_db
class TestEventSearchAPI:
    """Tests for GET /api/events/search."""

    def test_anonymous_cannot_search_events(self, anon_client: APIClient) -> None:
        """Unauthenticated client receives 401."""
        response = anon_client.get(SEARCH_URL)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_search_route_not_mistaken_for_event_id(self, user_api_client: APIClient) -> None:
        """GET /api/events/search resolves to search endpoint, not 404 detail lookup."""
        response = user_api_client.get(SEARCH_URL)
        assert response.status_code == status.HTTP_200_OK

    def test_no_params_returns_all_upcoming_events_ordered(
        self, user_api_client: APIClient
    ) -> None:
        """No params returns upcoming events ordered by starts_at ascending."""
        now = timezone.now()
        EventFactory(code="PAST01", starts_at=now - timedelta(days=1))
        later = EventFactory(code="LATER01", starts_at=now + timedelta(days=5))
        sooner = EventFactory(code="SOON01", starts_at=now + timedelta(days=2))

        response = user_api_client.get(SEARCH_URL)

        assert response.status_code == status.HTTP_200_OK
        assert [item["code"] for item in response.data["results"]] == [sooner.code, later.code]

    def test_filter_by_name_case_insensitive_partial(self, user_api_client: APIClient) -> None:
        """name filter performs case-insensitive partial matching."""
        match = EventFactory(name="Midnight Jazz Gala")
        EventFactory(name="Tech Summit")

        response = user_api_client.get(SEARCH_URL, data={"name": "jazz"})

        assert response.status_code == status.HTTP_200_OK
        assert [item["id"] for item in response.data["results"]] == [match.id]

    def test_filter_by_venue_case_insensitive_partial(self, user_api_client: APIClient) -> None:
        """venue filter performs case-insensitive partial matching."""
        match = EventFactory(venue="Madison Square Garden")
        EventFactory(venue="City Hall")

        response = user_api_client.get(SEARCH_URL, data={"venue": "square"})

        assert response.status_code == status.HTTP_200_OK
        assert [item["id"] for item in response.data["results"]] == [match.id]

    def test_filter_by_category_exact_match(self, user_api_client: APIClient) -> None:
        """category filter matches exact event category."""
        match = EventFactory(category="theatre")
        EventFactory(category="sports")

        response = user_api_client.get(SEARCH_URL, data={"category": "theatre"})

        assert response.status_code == status.HTTP_200_OK
        assert [item["id"] for item in response.data["results"]] == [match.id]

    def test_invalid_category_returns_400(self, user_api_client: APIClient) -> None:
        """Unknown category value returns 400."""
        response = user_api_client.get(SEARCH_URL, data={"category": "comedy"})
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_filter_by_date_from_and_date_to_inclusive(self, user_api_client: APIClient) -> None:
        """date_from and date_to filter starts_at inclusively on both boundary dates."""
        now = timezone.now()
        d1 = (now + timedelta(days=5)).replace(hour=10, minute=0, second=0, microsecond=0)
        d2 = (now + timedelta(days=10)).replace(hour=18, minute=30, second=0, microsecond=0)

        EventFactory(code="BEFORE", starts_at=d1 - timedelta(days=1))
        on_start = EventFactory(code="ONSTART", starts_at=d1)
        on_end = EventFactory(code="ONEND", starts_at=d2)
        EventFactory(code="AFTER", starts_at=d2 + timedelta(days=1))

        response = user_api_client.get(
            SEARCH_URL,
            data={"date_from": d1.date().isoformat(), "date_to": d2.date().isoformat()},
        )

        assert response.status_code == status.HTTP_200_OK
        assert [item["code"] for item in response.data["results"]] == [on_start.code, on_end.code]

    @pytest.mark.parametrize(
        "params",
        [
            {"date_from": "not-a-date"},
            {"date_to": "2026/99/99"},
            {"date_from": "2027-05-10", "date_to": "2027-05-01"},
        ],
    )
    def test_invalid_date_params_return_400(
        self, user_api_client: APIClient, params: dict[str, str]
    ) -> None:
        """Malformed dates or date_from > date_to return 400."""
        response = user_api_client.get(SEARCH_URL, data=params)
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_filter_by_min_and_max_price_inclusive(self, user_api_client: APIClient) -> None:
        """min_price and max_price filter ticket_price inclusively."""
        EventFactory(code="CHEAP", ticket_price=Decimal("19.99"))
        at_min = EventFactory(code="MIN", ticket_price=Decimal("20.00"))
        at_max = EventFactory(code="MAX", ticket_price=Decimal("50.00"))
        EventFactory(code="EXPENSIVE", ticket_price=Decimal("50.01"))

        response = user_api_client.get(
            SEARCH_URL, data={"min_price": "20.00", "max_price": "50.00"}
        )

        assert response.status_code == status.HTTP_200_OK
        assert {item["code"] for item in response.data["results"]} == {at_min.code, at_max.code}

    @pytest.mark.parametrize(
        "params",
        [
            {"min_price": "-1"},
            {"max_price": "-5.50"},
            {"min_price": "abc"},
            {"max_price": "xyz"},
            {"min_price": "100", "max_price": "50"},
        ],
    )
    def test_invalid_price_params_return_400(
        self, user_api_client: APIClient, params: dict[str, str]
    ) -> None:
        """Negative, non-numeric, or inverted price bounds return 400."""
        response = user_api_client.get(SEARCH_URL, data=params)
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_combined_filters_use_and_logic_and_exclude_past_events(
        self, user_api_client: APIClient
    ) -> None:
        """Combined filters apply with AND and never include past events."""
        now = timezone.now()
        target_start = now + timedelta(days=7)
        past_matching = EventFactory(
            code="PAST",
            category="conference",
            ticket_price=Decimal("40.00"),
            starts_at=now - timedelta(days=2),
        )
        valid_match = EventFactory(
            code="MATCH",
            category="conference",
            ticket_price=Decimal("40.00"),
            starts_at=target_start,
        )
        EventFactory(
            code="WRONG_CAT",
            category="concert",
            ticket_price=Decimal("40.00"),
            starts_at=target_start,
        )
        EventFactory(
            code="TOO_HIGH",
            category="conference",
            ticket_price=Decimal("120.00"),
            starts_at=target_start,
        )

        response = user_api_client.get(
            SEARCH_URL,
            data={
                "category": "conference",
                "min_price": "30",
                "max_price": "60",
                "date_from": (now - timedelta(days=5)).date().isoformat(),
                "date_to": (now + timedelta(days=10)).date().isoformat(),
            },
        )

        assert response.status_code == status.HTTP_200_OK
        ids = [item["id"] for item in response.data["results"]]
        assert ids == [valid_match.id]
        assert past_matching.id not in ids

    def test_search_pagination_preserves_filters_across_pages(
        self, user_api_client: APIClient
    ) -> None:
        """Filtered search results are paginated and filters persist on page 2."""
        now = timezone.now()
        for idx in range(12):
            EventFactory(
                code=f"CON{idx:02d}",
                category="concert",
                starts_at=now + timedelta(days=idx + 1),
            )
        EventFactory(code="SPORT01", category="sports", starts_at=now + timedelta(days=1))

        page1 = user_api_client.get(SEARCH_URL, data={"category": "concert"})

        assert page1.status_code == status.HTTP_200_OK
        assert page1.data["count"] == 12
        assert len(page1.data["results"]) == 10
        assert page1.data["next"] is not None
        assert "category=concert" in page1.data["next"]

        page2 = user_api_client.get(page1.data["next"])
        assert page2.status_code == status.HTTP_200_OK
        assert len(page2.data["results"]) == 2
        assert all(item["category"] == "concert" for item in page2.data["results"])

    def test_no_matching_events_returns_200_empty_results(
        self, user_api_client: APIClient
    ) -> None:
        """No matches returns 200 with count=0 and empty results list."""
        EventFactory(name="Rock Concert")
        response = user_api_client.get(SEARCH_URL, data={"name": "nonexistent-xyz"})

        assert response.status_code == status.HTTP_200_OK
        assert response.data["count"] == 0
        assert response.data["results"] == []
