"""Domain exceptions for user profile and password operations."""

from apps.users.constants import (
    ERROR_INVALID_CURRENT_PASSWORD,
    ERROR_PASSWORD_UNCHANGED,
)


class UserError(Exception):
    """Base exception for user domain errors."""


class InvalidCurrentPassword(UserError):
    """Raised when the provided current password does not match."""

    def __init__(self, message: str = ERROR_INVALID_CURRENT_PASSWORD) -> None:
        """Initialize with a default or custom error message."""
        super().__init__(message)


class PasswordUnchanged(UserError):
    """Raised when the new password matches the current password."""

    def __init__(self, message: str = ERROR_PASSWORD_UNCHANGED) -> None:
        """Initialize with a default or custom error message."""
        super().__init__(message)
