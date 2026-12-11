export function canCancel(booking, now = new Date()) {
  if (!booking || booking.status !== 'confirmed') {
    return false
  }
  const startsAt = new Date(booking.event?.starts_at)
  return startsAt.getTime() > now.getTime()
}
