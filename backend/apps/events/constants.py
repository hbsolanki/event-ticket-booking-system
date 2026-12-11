"""Domain constants for the events app."""

from decimal import Decimal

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

TICKET_PRICE_MAX_DIGITS = 10
TICKET_PRICE_DECIMAL_PLACES = 2
MIN_TICKET_PRICE = Decimal("0.00")
MIN_SEATS_TO_ADD = 1

FILTER_PARAM_NAME = "name"
FILTER_PARAM_VENUE = "venue"
FILTER_PARAM_CATEGORY = "category"
FILTER_PARAM_DATE_FROM = "date_from"
FILTER_PARAM_DATE_TO = "date_to"
FILTER_PARAM_MIN_PRICE = "min_price"
FILTER_PARAM_MAX_PRICE = "max_price"

ERROR_DUPLICATE_CODE = "An event with this code already exists."
ERROR_NEGATIVE_PRICE = "Ticket price cannot be negative."
ERROR_PAST_START_TIME = "Event start time must be in the future."
ERROR_DATE_RANGE_INVALID = "date_from cannot be later than date_to."
ERROR_PRICE_RANGE_INVALID = "min_price cannot be greater than max_price."
ERROR_EVENT_DEFAULT = "An event error occurred."
ERROR_INVALID_SEAT_COUNT = "Seats must be a positive integer."
ERROR_EVENT_HAS_STARTED = "Cannot add seats to an event that has already started."
