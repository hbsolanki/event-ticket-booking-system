"""Unit tests for custom DRF exception handler."""

from common.exceptions import custom_exception_handler


def test_unmapped_exception_returns_none() -> None:
    """Unmapped non-DRF exceptions return None so Django handles them as 500."""
    result = custom_exception_handler(RuntimeError("unexpected failure"), {})
    assert result is None
