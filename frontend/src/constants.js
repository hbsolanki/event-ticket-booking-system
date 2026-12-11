/** LocalStorage keys for JWT persistence. */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
}

/** Application route paths. */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  BOOKINGS: '/my-bookings',
  ADMIN: '/admin',
}

/** Backend API endpoints. */
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
  EVENTS: '/events',
  EVENT_SEARCH: '/events/search',
}

/** Validation and error messages used across auth forms. */
export const AUTH_MESSAGES = {
  NAME_REQUIRED: 'Name is required',
  EMAIL_REQUIRED: 'Email is required',
  EMAIL_INVALID: 'Enter a valid email address',
  PASSWORD_REQUIRED: 'Password is required',
  PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters',
  LOGIN_FAILED: 'Unable to sign in. Please try again.',
  REGISTER_FAILED: 'Registration failed. Please try again.',
}

export const MIN_PASSWORD_LENGTH = 8
export const USER_ROLE_ADMIN = 'admin'

/** Events dashboard pagination and threshold constants. */
export const EVENTS_PAGE_SIZE = 9
export const LOW_SEAT_THRESHOLD = 10

/** Supported event categories and display labels. */
export const EVENT_CATEGORIES = [
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
]

export const EVENT_CATEGORY_LABELS = Object.fromEntries(
  EVENT_CATEGORIES.map((category) => [category.value, category.label]),
)

/** User-facing messages for the events dashboard and filters. */
export const EVENT_MESSAGES = {
  LOAD_FAILED: 'Failed to load events. Please try again.',
  EMPTY: 'No events match your filters.',
  FEW_SEATS: 'Few seats left',
  MIN_MAX_PRICE_ERROR: 'Min price cannot exceed max price',
  DATE_RANGE_ERROR: 'Date from cannot be after date to',
}
