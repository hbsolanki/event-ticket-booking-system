import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import client from '../api/client.js'
import { useMyBookings } from './useMyBookings.js'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const BOOKING_1 = {
  id: 1,
  event: { id: 10, name: 'Rock Night', venue: 'Arena', starts_at: '2099-12-20T18:00:00Z', code: 'R1' },
  tickets: 2,
  total_price: '1000.00',
  status: 'confirmed',
  booked_at: '2026-12-10T10:00:00Z',
}

describe('useMyBookings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads page 1 on mount and supports pagination and reload', async () => {
    client.get
      .mockResolvedValueOnce({ data: { count: 12, results: [BOOKING_1] } })
      .mockResolvedValueOnce({ data: { count: 12, results: [{ ...BOOKING_1, id: 2 }] } })
      .mockResolvedValueOnce({ data: { count: 12, results: [{ ...BOOKING_1, id: 3 }] } })

    const { result } = renderHook(() => useMyBookings())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.bookings).toEqual([BOOKING_1])
    expect(result.current.count).toBe(12)
    expect(result.current.page).toBe(1)

    act(() => result.current.setPage(2))
    await waitFor(() => expect(result.current.bookings[0].id).toBe(2))
    expect(result.current.page).toBe(2)

    act(() => result.current.reload())
    await waitFor(() => expect(result.current.bookings[0].id).toBe(3))
  })

  it('sets readable error on failed fetch', async () => {
    client.get.mockRejectedValueOnce(new Error('Network down'))

    const { result } = renderHook(() => useMyBookings())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toMatch(/failed to load bookings/i)
  })

  it('ignores stale responses when a newer request finishes first', async () => {
    let resolveFirst
    let resolveSecond
    client.get
      .mockImplementationOnce(() => new Promise((r) => { resolveFirst = r }))
      .mockImplementationOnce(() => new Promise((r) => { resolveSecond = r }))

    const { result } = renderHook(() => useMyBookings())
    act(() => result.current.setPage(2))

    await act(async () => {
      resolveSecond({ data: { count: 1, results: [{ ...BOOKING_1, id: 99 }] } })
    })
    await waitFor(() => expect(result.current.bookings[0].id).toBe(99))

    await act(async () => {
      resolveFirst({ data: { count: 1, results: [{ ...BOOKING_1, id: 1 }] } })
    })
    expect(result.current.bookings[0].id).toBe(99)
  })

  it('updates booking status locally on cancel and leaves list unchanged on failure', async () => {
    client.get.mockResolvedValueOnce({ data: { count: 1, results: [BOOKING_1] } })
    client.post
      .mockResolvedValueOnce({ data: { ...BOOKING_1, status: 'cancelled' } })
      .mockRejectedValueOnce({ response: { status: 400, data: { detail: 'Already cancelled.' } } })

    const { result } = renderHook(() => useMyBookings())
    await waitFor(() => expect(result.current.loading).toBe(false))

    let outcome
    await act(async () => {
      outcome = await result.current.cancel(BOOKING_1)
    })
    expect(outcome).toEqual({ ok: true })
    expect(result.current.bookings[0].status).toBe('cancelled')
    expect(client.get).toHaveBeenCalledTimes(1)

    await act(async () => {
      outcome = await result.current.cancel(BOOKING_1)
    })
    expect(outcome).toEqual({ ok: false, error: 'Already cancelled.' })
    expect(result.current.bookings[0].status).toBe('cancelled')
  })

  it('ignores stale errors when an older request fails after a newer one', async () => {
    let rejectFirst
    let resolveSecond
    client.get
      .mockImplementationOnce(() => new Promise((_, reject) => { rejectFirst = reject }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveSecond = resolve }))

    const { result } = renderHook(() => useMyBookings())
    act(() => result.current.setPage(2))

    await act(async () => {
      resolveSecond({ data: { count: 1, results: [BOOKING_1] } })
    })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      rejectFirst(new Error('Stale failure'))
    })
    expect(result.current.error).toBe('')
    expect(result.current.bookings).toEqual([BOOKING_1])
  })

  it('uses fallback values for empty response and network error on cancel', async () => {
    client.get.mockResolvedValueOnce({ data: {} })
    client.post.mockRejectedValueOnce(new Error('Network error'))

    const { result } = renderHook(() => useMyBookings())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.bookings).toEqual([])
    expect(result.current.count).toBe(0)

    let outcome
    await act(async () => {
      outcome = await result.current.cancel(BOOKING_1)
    })
    expect(outcome).toEqual({ ok: false, error: 'Unable to cancel booking. Please try again.' })
  })

  it('preserves nested event details when cancel returns event as numeric id', async () => {
    client.get.mockResolvedValueOnce({ data: { count: 1, results: [BOOKING_1] } })
    client.post.mockResolvedValueOnce({
      data: { ...BOOKING_1, event: 10, status: 'cancelled' },
    })

    const { result } = renderHook(() => useMyBookings())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.cancel(BOOKING_1)
    })

    expect(result.current.bookings[0].status).toBe('cancelled')
    expect(result.current.bookings[0].event).toEqual(BOOKING_1.event)
  })
})
