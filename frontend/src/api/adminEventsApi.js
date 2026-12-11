import client from './client.js'

export async function createEvent(payload) {
  const response = await client.post('/events', payload)
  return response.data
}

export async function updateEvent(id, payload) {
  const response = await client.put(`/events/${id}`, payload)
  return response.data
}

export async function deleteEvent(id) {
  await client.delete(`/events/${id}`)
}

export async function addSeats(id, seats) {
  const response = await client.post(`/events/${id}/add-seats`, { seats })
  return response.data
}
