"""Shared DRF pagination classes."""

from rest_framework.pagination import PageNumberPagination

from common.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE


class StandardPagination(PageNumberPagination):
    """Default page-number pagination with configurable page size."""

    page_size = DEFAULT_PAGE_SIZE
    page_size_query_param = "page_size"
    max_page_size = MAX_PAGE_SIZE
