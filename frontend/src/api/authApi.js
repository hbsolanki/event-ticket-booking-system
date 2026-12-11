import { API_ENDPOINTS } from '../constants.js'
import client from './client.js'

/** Authenticate with email and password and return access/refresh tokens. */
export async function loginRequest(email, password) {
  const response = await client.post(API_ENDPOINTS.LOGIN, { email, password })
  return response.data
}

/** Register a new user account and return the created user summary. */
export async function registerRequest(email, password, name) {
  const response = await client.post(API_ENDPOINTS.REGISTER, { email, password, name })
  return response.data
}

/** Fetch the currently authenticated user's profile. */
export async function fetchMeRequest() {
  const response = await client.get(API_ENDPOINTS.ME)
  return response.data
}
