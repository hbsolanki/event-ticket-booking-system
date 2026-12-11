import { STORAGE_KEYS } from '../constants.js'

/** Return the stored JWT access token, or null if absent. */
export function getAccessToken() {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
}

/** Return the stored JWT refresh token, or null if absent. */
export function getRefreshToken() {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
}

/** Persist both access and refresh JWTs in localStorage. */
export function saveTokens({ access, refresh }) {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access)
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh)
}

/** Update only the stored JWT access token. */
export function setAccessToken(access) {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access)
}

/** Remove both JWTs from localStorage. */
export function clearTokens() {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
}
