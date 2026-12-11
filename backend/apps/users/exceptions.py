"""Domain exceptions for user profile and password operations."""


class UserError(Exception):
    """Base exception for user domain errors."""


class InvalidCurrentPassword(UserError):
    """Raised when the provided current password does not match."""

    default_message = "Current password is incorrect."

    def __init__(self, message: str = default_message) -> None:
        super().__init__(message)


class PasswordUnchanged(UserError):
    """Raised when the new password matches the current password."""

    default_message = "New password must be different from the current password."

    def __init__(self, message: str = default_message) -> None:
        super().__init__(message)
