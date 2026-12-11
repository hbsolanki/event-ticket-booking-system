import { API_ENDPOINTS } from '../constants.js'
import client from './client.js'

/** Create a new event as an admin. */
export async function createEvent(payload) {
  const response = await client.post(API_ENDPOINTS.EVENTS, payload)
  return response.data
}

/** Update an existing event by id (without modifying seats_available). */
export async function updateEvent(id, payload) {
  const response = await client.put(API_ENDPOINTS.EVENT_DETAIL(id), payload)
  return response.data
}

/** Delete an event by id. */
export async function deleteEvent(id) {
  await client.delete(API_ENDPOINTS.EVENT_DETAIL(id))
}

/** Add additional seats to an existing event. */
export async function addSeats(id, seats) {
  const response = await client.post(API_ENDPOINTS.EVENT_ADD_SEATS(id), { seats })
  return response.data
}
