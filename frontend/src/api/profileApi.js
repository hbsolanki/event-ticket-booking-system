import { API_ENDPOINTS } from '../constants.js'
import client from './client.js'

/** Update the authenticated user's profile name. */
export async function updateProfile({ name }) {
  const response = await client.patch(API_ENDPOINTS.ME, { name })
  return response.data
}

/** Change the authenticated user's password after verifying the current one. */
export async function changePassword({ current_password, new_password }) {
  const response = await client.post(API_ENDPOINTS.CHANGE_PASSWORD, {
    current_password,
    new_password,
  })
  return response.data
}
