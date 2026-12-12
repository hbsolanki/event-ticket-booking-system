"""Tests for the custom User model and manager."""

import pytest

from apps.users.models import User


@pytest.mark.django_db
class TestUserModel:
    """Unit tests for custom User model behavior."""

    def test_email_is_login_field_and_no_username_field(self) -> None:
        """User uses email as USERNAME_FIELD and has no username field."""
        assert User.USERNAME_FIELD == "email"
        field_names = {field.name for field in User._meta.get_fields()}
        assert "username" not in field_names

    def test_role_defaults_to_user_and_choices(self) -> None:
        """Role field defaults to 'user' and exposes 'user'/'admin' choices."""
        user = User.objects.create_user(email="alice@example.com", password="Password123!")
        assert user.role == "user"
        assert user.is_admin is False
        role_choices = dict(User._meta.get_field("role").choices)
        assert set(role_choices.keys()) == {"user", "admin"}

    def test_create_user_normalizes_email_and_hashes_password(self) -> None:
        """create_user normalizes the email domain and stores a hashed password."""
        raw_password = "SecretPassword123!"
        user = User.objects.create_user(email="Alice@EXAMPLE.COM", password=raw_password)
        assert user.email == "Alice@example.com"
        assert user.password != raw_password
        assert user.check_password(raw_password) is True

    def test_create_user_without_email_raises_value_error(self) -> None:
        """create_user raises ValueError when email is empty or missing."""
        with pytest.raises(ValueError):
            User.objects.create_user(email="", password="Password123!")

    def test_create_superuser_sets_admin_role(self) -> None:
        """create_superuser sets role to 'admin', is_admin=True, and staff/superuser flags."""
        admin = User.objects.create_superuser(
            email="admin@example.com",
            password="AdminPassword123!",
        )
        assert admin.role == "admin"
        assert admin.is_admin is True
        assert admin.is_staff is True
        assert admin.is_superuser is True

    def test_user_str_returns_email(self) -> None:
        """str(user) returns the user's email address."""
        user = User.objects.create_user(email="str@example.com", password="Password123!")
        assert str(user) == "str@example.com"
