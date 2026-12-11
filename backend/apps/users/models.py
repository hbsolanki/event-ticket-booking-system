"""Custom User model and manager for email-based authentication."""

from typing import Any

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models

from apps.users.constants import MAX_NAME_LENGTH, MAX_ROLE_LENGTH, ROLE_ADMIN, ROLE_USER


class UserManager(BaseUserManager["User"]):
    """Manager for creating regular users and superusers using email."""

    def create_user(
        self,
        email: str,
        password: str | None = None,
        **extra_fields: Any,
    ) -> "User":
        """Create and save a regular user with a normalized email and hashed password."""
        if not email:
            raise ValueError("Users must have an email address.")
        normalized_email = self.normalize_email(email)
        extra_fields.setdefault("role", User.Role.USER)
        user = self.model(email=normalized_email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(
        self,
        email: str,
        password: str | None = None,
        **extra_fields: Any,
    ) -> "User":
        """Create and save a superuser with admin role and staff/superuser flags."""
        extra_fields["role"] = User.Role.ADMIN
        extra_fields["is_staff"] = True
        extra_fields["is_superuser"] = True
        return self.create_user(email=email, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Custom user model that authenticates with email instead of username."""

    class Role(models.TextChoices):
        """Supported user roles."""

        USER = ROLE_USER, "User"
        ADMIN = ROLE_ADMIN, "Admin"

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=MAX_NAME_LENGTH, blank=True, default="")
    role = models.CharField(max_length=MAX_ROLE_LENGTH, choices=Role.choices, default=Role.USER)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    @property
    def is_admin(self) -> bool:
        """Return True if the user has the admin role."""
        return self.role == self.Role.ADMIN

    def __str__(self) -> str:
        """Return the user's email as its string representation."""
        return self.email
