import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import client from '../api/client.js'
import { useAdminEvents } from './useAdminEvents.js'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

const EVENT_1 = {
  id: 1,
  code: 'EV01',
  name: 'PyCon',
  venue: 'Hall',
  category: 'conference',
  starts_at: '2099-12-20T10:00:00Z',
  ticket_price: '500.00',
  seats_available: 20,
}

describe('useAdminEvents', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads events and refreshes after create, update, remove, and addSeats', async () => {
    client.get.mockResolvedValue({ data: { count: 1, results: [EVENT_1] } })
    client.post.mockResolvedValue({ data: EVENT_1 })
    client.put.mockResolvedValue({ data: EVENT_1 })
    client.delete.mockResolvedValue({ status: 204 })

    const { result } = renderHook(() => useAdminEvents())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.events).toEqual([EVENT_1])

    await act(async () => {
      await result.current.create({ code: 'EV02' })
      await result.current.update(1, { name: 'PyCon 2' })
      await result.current.remove(1)
      await result.current.addSeats(1, 10)
    })

    expect(client.post).toHaveBeenCalledWith('/events', { code: 'EV02' })
    expect(client.put).toHaveBeenCalledWith('/events/1', { name: 'PyCon 2' })
    expect(client.delete).toHaveBeenCalledWith('/events/1')
    expect(client.post).toHaveBeenCalledWith('/events/1/add-seats', { seats: 10 })
    expect(client.get.mock.calls.length).toBeGreaterThanOrEqual(5)
  })

  it('exposes server error on failure and keeps existing list', async () => {
    client.get.mockResolvedValueOnce({ data: { count: 1, results: [EVENT_1] } })
    client.post.mockRejectedValueOnce({
      response: { status: 400, data: { code: ['Duplicate code.'] } },
    })

    const { result } = renderHook(() => useAdminEvents())
    await waitFor(() => expect(result.current.loading).toBe(false))

    let outcome
    await act(async () => {
      outcome = await result.current.create({ code: 'EV01' })
    })

    expect(outcome.ok).toBe(false)
    expect(outcome.fieldErrors).toEqual({ code: ['Duplicate code.'] })
    expect(result.current.events).toEqual([EVENT_1])
  })
})
