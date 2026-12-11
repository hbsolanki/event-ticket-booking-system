import { useCallback, useEffect, useRef, useState } from 'react'
import { cancelBooking, listMyBookings } from '../api/bookingsApi.js'

export function useMyBookings() {
  const [bookings, setBookings] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const requestIdRef = useRef(0)

  const beginFetch = useCallback(() => {
    setLoading(true)
    setError('')
  }, [])

  useEffect(() => {
    const currentId = ++requestIdRef.current

    listMyBookings({ page })
      .then((data) => {
        if (currentId !== requestIdRef.current) {
          return
        }
        setBookings(data.results || [])
        setCount(data.count || 0)
      })
      .catch(() => {
        if (currentId !== requestIdRef.current) {
          return
        }
        setError('Failed to load bookings. Please try again.')
      })
      .finally(() => {
        if (currentId === requestIdRef.current) {
          setLoading(false)
        }
      })
  }, [page, reloadTick])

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
      setBookings((prev) => prev.map((item) => (item.id === booking.id ? updated : item)))
      return { ok: true }
    } catch (err) {
      const msg =
        err?.response?.data?.detail || 'Unable to cancel booking. Please try again.'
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
