import { useCallback, useEffect, useState } from 'react'
import { cancelBooking, listMyBookings } from '../api/bookingsApi.js'
import { BOOKING_MESSAGES } from '../constants.js'
import { useLatestRequest } from './useLatestRequest.js'

/** Manage paginated user bookings, stale-response guarding, and local cancellation updates. */
export function useMyBookings() {
  const [bookings, setBookings] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const { nextRequestId, isLatest } = useLatestRequest()

  const beginFetch = useCallback(() => {
    setLoading(true)
    setError('')
  }, [])

  useEffect(() => {
    const currentId = nextRequestId()

    listMyBookings({ page })
      .then((data) => {
        if (!isLatest(currentId)) {
          return
        }
        setBookings(data.results || [])
        setCount(data.count || 0)
      })
      .catch(() => {
        if (!isLatest(currentId)) {
          return
        }
        setError(BOOKING_MESSAGES.LOAD_FAILED)
      })
      .finally(() => {
        if (isLatest(currentId)) {
          setLoading(false)
        }
      })
  }, [page, reloadTick, nextRequestId, isLatest])

  const updatePage = useCallback(
    (nextPage) => {
      beginFetch()
      setPage(nextPage)
    },
    [beginFetch],
  )

  const reload = useCallback(() => {
    beginFetch()
    setReloadTick((t) => t + 1)
  }, [beginFetch])

  const cancel = useCallback(async (booking) => {
    try {
      const updated = await cancelBooking(booking.id)
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id ? { ...item, status: updated.status } : item,
        ),
      )
      return { ok: true }
    } catch (err) {
      const msg = err?.response?.data?.detail || BOOKING_MESSAGES.CANCEL_FAILED
      return { ok: false, error: msg }
    }
  }, [])

  return {
    bookings,
    count,
    page,
    loading,
    error,
    setPage: updatePage,
    reload,
    cancel,
  }
}
