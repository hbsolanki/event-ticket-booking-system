"""Shared DRF pagination classes."""

from rest_framework.pagination import PageNumberPagination


class StandardPagination(PageNumberPagination):
    """Default page-number pagination with 10 items per page."""

    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100
