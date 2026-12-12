/** LocalStorage keys for JWT persistence. */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
}

/** Application route paths. */
export const ROUTES = {
  HOME: '/',
  EVENTS: '/events',
  LOGIN: '/login',
  REGISTER: '/register',
  BOOKINGS: '/my-bookings',
  PROFILE: '/profile',
  ADMIN: '/admin',
}

/** Backend API endpoints. */
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
  CHANGE_PASSWORD: '/auth/change-password',
  EVENTS: '/events',
  EVENT_SEARCH: '/events/search',
  EVENT_DETAIL: (eventId) => `/events/${eventId}`,
  EVENT_BOOK: (eventId) => `/events/${eventId}/book`,
  EVENT_ADD_SEATS: (eventId) => `/events/${eventId}/add-seats`,
  MY_BOOKINGS: '/bookings/me',
  CANCEL_BOOKING: (bookingId) => `/bookings/${bookingId}/cancel`,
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

export const BOOKINGS_PAGE_SIZE = 10

export const BOOKING_STATUS = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
}

/** User-facing messages for booking creation and cancellation flows. */
export const BOOKING_MESSAGES = {
  LOAD_FAILED: 'Failed to load bookings. Please try again.',
  BOOK_FAILED: 'Booking failed. Please try again.',
  CANCEL_FAILED: 'Unable to cancel booking. Please try again.',
  CANCEL_SUCCESS: 'Booking cancelled.',
  EMPTY: 'You have no bookings yet.',
  BOOK_SUCCESS: (tickets, eventName) => `Booked ${tickets} ticket(s) for ${eventName}.`,
}

/** User-facing messages for admin event management. */
export const ADMIN_EVENT_MESSAGES = {
  CREATED: 'Event created.',
  UPDATED: 'Event updated.',
  DELETED: 'Event deleted.',
  SEATS_ADDED: (seats) => `Added ${seats} seat(s).`,
  CREATE_FAILED: 'Failed to create event.',
  UPDATE_FAILED: 'Failed to update event.',
  DELETE_FAILED: 'Failed to delete event.',
  ADD_SEATS_FAILED: 'Failed to add seats.',
  EMPTY: 'No events yet.',
  SEATS_INVALID: 'Enter a whole number of at least 1',
}

/** User-facing messages for profile update and password change forms. */
export const PROFILE_MESSAGES = {
  NAME_REQUIRED: 'Name is required',
  PROFILE_UPDATED: 'Profile updated.',
  PROFILE_UPDATE_FAILED: 'Failed to update profile.',
  CURRENT_PASSWORD_REQUIRED: 'Current password is required',
  PASSWORD_MIN_LENGTH: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
  PASSWORDS_MISMATCH: 'Passwords do not match',
  PASSWORD_UPDATED: 'Password updated.',
  PASSWORD_CHANGE_FAILED: 'Unable to change password.',
}
