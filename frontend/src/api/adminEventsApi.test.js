import { beforeEach, describe, expect, it, vi } from 'vitest'
import client from './client.js'
import { addSeats, createEvent, deleteEvent, updateEvent } from './adminEventsApi.js'

vi.mock('./client.js', () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('adminEventsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('createEvent posts payload to /events', async () => {
    const payload = { code: 'EV01', name: 'Summit' }
    client.post.mockResolvedValueOnce({ data: { id: 1, ...payload } })

    const result = await createEvent(payload)

    expect(client.post).toHaveBeenCalledWith('/events', payload)
    expect(result).toEqual({ id: 1, ...payload })
  })

  it('updateEvent puts payload to /events/{id}', async () => {
    const payload = { code: 'EV01', name: 'Updated Summit' }
    client.put.mockResolvedValueOnce({ data: { id: 5, ...payload } })

    const result = await updateEvent(5, payload)

    expect(client.put).toHaveBeenCalledWith('/events/5', payload)
    expect(result).toEqual({ id: 5, ...payload })
  })

  it('deleteEvent deletes /events/{id}', async () => {
    client.delete.mockResolvedValueOnce({ status: 204 })

    await deleteEvent(5)

    expect(client.delete).toHaveBeenCalledWith('/events/5')
  })

  it('addSeats posts seats count to /events/{id}/add-seats', async () => {
    const updated = { id: 5, seats_available: 70 }
    client.post.mockResolvedValueOnce({ data: updated })

    const result = await addSeats(5, 20)

    expect(client.post).toHaveBeenCalledWith('/events/5/add-seats', { seats: 20 })
    expect(result).toEqual(updated)
  })
})
