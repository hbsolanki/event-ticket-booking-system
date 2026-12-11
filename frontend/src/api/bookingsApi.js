import client from './client.js'

export async function bookTickets(eventId, tickets) {
  const response = await client.post(`/events/${eventId}/book`, { tickets })
  return response.data
}

export async function listMyBookings({ page = 1 } = {}) {
  const response = await client.get('/bookings/me', { params: { page } })
  return response.data
}

export async function cancelBooking(bookingId) {
  const response = await client.post(`/bookings/${bookingId}/cancel`)
  return response.data
}
