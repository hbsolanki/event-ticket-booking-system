import { BOOKING_STATUS } from '../constants.js'

/** Return true only if a booking is confirmed and its event starts in the future. */
export function canCancel(booking, now = new Date()) {
  if (!booking || booking.status !== BOOKING_STATUS.CONFIRMED) {
    return false
  }
  const startsAt = new Date(booking.event?.starts_at)
  return startsAt.getTime() > now.getTime()
}
