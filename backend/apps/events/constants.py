"""Domain constants for the events app."""

from django.db import models


class EventCategory(models.TextChoices):
    """Supported event categories."""

    CONCERT = "concert", "Concert"
    CONFERENCE = "conference", "Conference"
    SPORTS = "sports", "Sports"
    THEATRE = "theatre", "Theatre"


MAX_CODE_LENGTH = 50
MAX_NAME_LENGTH = 255
MAX_VENUE_LENGTH = 255
MAX_CATEGORY_LENGTH = 20
