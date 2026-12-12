"""Business logic for user registration and password management."""

from apps.users.exceptions import InvalidCurrentPassword, PasswordUnchanged
from apps.users.models import User


def register_user(*, email: str, password: str, name: str = "") -> User:
    """Create a standard user account with role='user'."""
    return User.objects.create_user(
        email=email,
        password=password,
        name=name,
        role=User.Role.USER,
    )


def change_password(*, user: User, current_password: str, new_password: str) -> None:
    """Verify the current password, reject an unchanged password, and store the new hash."""
    if not user.check_password(current_password):
        raise InvalidCurrentPassword()
    if user.check_password(new_password):
        raise PasswordUnchanged()
    user.set_password(new_password)
    user.save(update_fields=["password"])
