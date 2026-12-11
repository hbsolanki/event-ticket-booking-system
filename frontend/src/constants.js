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
  BOOKINGS: '/bookings',
  ADMIN: '/admin',
}

/** Backend API endpoints. */
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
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
