"""Factories for user tests."""

import factory

from apps.users.models import User


class UserFactory(factory.django.DjangoModelFactory):
    """Factory for creating User instances in tests."""

    class Meta:
        model = User

    email = factory.Sequence(lambda n: f"user{n}@example.com")
    name = factory.Faker("name")
    role = "user"
    password = factory.PostGenerationMethodCall("set_password", "StrongPass123!")

    @classmethod
    def _create(cls, model_class: type[User], *args: object, **kwargs: object) -> User:
        """Create a user via the model manager so email normalization is applied."""
        password = kwargs.pop("password", None)
        user = model_class(*args, **kwargs)
        if password:
            user.set_password(str(password))
        user.save()
        return user
