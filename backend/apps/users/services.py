"""Business logic for user registration."""

from apps.users.models import User


def register_user(*, email: str, password: str, name: str = "") -> User:
    """Create a standard user account with role='user'."""
    return User.objects.create_user(
        email=email,
        password=password,
        name=name,
        role=User.Role.USER,
    )
