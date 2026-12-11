import { beforeEach, describe, expect, it, vi } from 'vitest'
import client from './client.js'
import { bookTickets, cancelBooking, listMyBookings } from './bookingsApi.js'

vi.mock('./client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

describe('bookingsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('bookTickets posts tickets count to /events/{id}/book', async () => {
    const booking = { id: 10, tickets: 2, status: 'confirmed' }
    client.post.mockResolvedValueOnce({ data: booking })

    const result = await bookTickets(5, 2)

    expect(client.post).toHaveBeenCalledWith('/events/5/book', { tickets: 2 })
    expect(result).toEqual(booking)
  })

  it('listMyBookings requests /bookings/me with page param', async () => {
    const payload = { count: 1, next: null, previous: null, results: [{ id: 1 }] }
    client.get.mockResolvedValueOnce({ data: payload })

    const result = await listMyBookings({ page: 2 })

    expect(client.get).toHaveBeenCalledWith('/bookings/me', { params: { page: 2 } })
    expect(result).toEqual(payload)
  })

  it('cancelBooking posts to /bookings/{id}/cancel', async () => {
    const cancelled = { id: 7, status: 'cancelled' }
    client.post.mockResolvedValueOnce({ data: cancelled })

    const result = await cancelBooking(7)

    expect(client.post).toHaveBeenCalledWith('/bookings/7/cancel')
    expect(result).toEqual(cancelled)
  })
})
