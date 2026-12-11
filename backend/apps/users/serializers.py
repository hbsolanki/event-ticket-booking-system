"""Serializers for user registration."""

from typing import Any

from rest_framework import serializers

from apps.users.constants import MIN_PASSWORD_LENGTH
from apps.users.models import User
from apps.users.services import register_user


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for validating and creating a new user account."""

    password = serializers.CharField(write_only=True, min_length=MIN_PASSWORD_LENGTH)
    name = serializers.CharField(required=False, allow_blank=True, default="")

    class Meta:
        """Serializer metadata."""

        model = User
        fields = ("id", "email", "name", "password")
        read_only_fields = ("id",)

    def validate_email(self, value: str) -> str:
        """Reject duplicate emails regardless of letter casing."""
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data: dict[str, Any]) -> User:
        """Delegate user creation to the service layer."""
        return register_user(
            email=validated_data["email"],
            password=validated_data["password"],
            name=validated_data.get("name", ""),
        )


class UserSerializer(serializers.ModelSerializer):
    """Read-only serializer for the authenticated user's profile."""

    class Meta:
        """Serializer metadata."""

        model = User
        fields = ("id", "email", "name", "role")
        read_only_fields = fields
