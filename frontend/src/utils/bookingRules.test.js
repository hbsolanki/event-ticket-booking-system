import { describe, expect, it } from 'vitest'
import { canCancel } from './bookingRules.js'

const FUTURE_BOOKING = {
  id: 1,
  status: 'confirmed',
  event: {
    id: 10,
    name: 'Rock Night',
    venue: 'Arena',
    starts_at: '2026-12-20T18:00:00Z',
    code: 'ROCK01',
  },
  tickets: 2,
  total_price: '2000.00',
  booked_at: '2026-12-10T10:00:00Z',
}

describe('canCancel', () => {
  const now = new Date('2026-12-11T12:00:00Z')

  it('returns true for a confirmed booking whose event starts in the future', () => {
    expect(canCancel(FUTURE_BOOKING, now)).toBe(true)
  })

  it('returns false for an already cancelled booking', () => {
    expect(canCancel({ ...FUTURE_BOOKING, status: 'cancelled' }, now)).toBe(false)
  })

  it('returns false when the event has already started or starts at now', () => {
    const pastBooking = {
      ...FUTURE_BOOKING,
      event: { ...FUTURE_BOOKING.event, starts_at: '2026-12-11T10:00:00Z' },
    }
    const exactNowBooking = {
      ...FUTURE_BOOKING,
      event: { ...FUTURE_BOOKING.event, starts_at: '2026-12-11T12:00:00Z' },
    }
    expect(canCancel(pastBooking, now)).toBe(false)
    expect(canCancel(exactNowBooking, now)).toBe(false)
  })
})
