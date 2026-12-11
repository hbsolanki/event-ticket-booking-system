"""Domain constants for the users app."""

ROLE_USER = "user"
ROLE_ADMIN = "admin"

MIN_PASSWORD_LENGTH = 8
MAX_NAME_LENGTH = 255
MAX_ROLE_LENGTH = 10

AUTH_SCHEMA_TAG = "Auth"
ROUTE_AUTH_REGISTER = "auth-register"
ROUTE_AUTH_LOGIN = "auth-login"
ROUTE_AUTH_REFRESH = "auth-refresh"
ROUTE_AUTH_ME = "auth-me"
