import { API_ENDPOINTS } from '../constants.js'
import client from './client.js'

/** Create a booking for an event with the requested ticket count. */
export async function bookTickets(eventId, tickets) {
  const response = await client.post(API_ENDPOINTS.EVENT_BOOK(eventId), { tickets })
  return response.data
}

/** Fetch paginated bookings for the authenticated user. */
export async function listMyBookings({ page = 1 } = {}) {
  const response = await client.get(API_ENDPOINTS.MY_BOOKINGS, { params: { page } })
  return response.data
}

/** Cancel an existing confirmed booking by id. */
export async function cancelBooking(bookingId) {
  const response = await client.post(API_ENDPOINTS.CANCEL_BOOKING(bookingId))
  return response.data
}
