"""Shared validation helpers."""


def validate_positive_int(
    value: int,
    *,
    min_value: int = 1,
    exception_cls: type[Exception] = ValueError,
) -> None:
    """Validate that value is a real int (not bool) >= min_value, else raise exception_cls."""
    is_valid_int = isinstance(value, int) and not isinstance(value, bool)
    if not is_valid_int or value < min_value:
        raise exception_cls()
