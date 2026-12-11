import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchEvents } from '../api/eventsApi.js'
import { EVENT_MESSAGES, EVENTS_PAGE_SIZE } from '../constants.js'

/** Manage paginated events, filter state, loading/error states, and stale-response cancellation. */
export function useEvents(pageSize = EVENTS_PAGE_SIZE) {
  const [events, setEvents] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [reloadTick, setReloadTick] = useState(0)

  const requestIdRef = useRef(0)

  const beginFetch = useCallback(() => {
    setLoading(true)
    setError('')
    setFieldErrors({})
  }, [])

  useEffect(() => {
    const currentId = ++requestIdRef.current

    fetchEvents({ filters, page, pageSize })
      .then((data) => {
        if (currentId !== requestIdRef.current) {
          return
        }
        setEvents(data.results || [])
        setCount(data.count || 0)
      })
      .catch((err) => {
        if (currentId !== requestIdRef.current) {
          return
        }
        if (err?.response?.status === 400 && typeof err.response.data === 'object') {
          setFieldErrors(err.response.data)
        } else {
          setError(EVENT_MESSAGES.LOAD_FAILED)
        }
      })
      .finally(() => {
        if (currentId === requestIdRef.current) {
          setLoading(false)
        }
      })
  }, [filters, page, pageSize, reloadTick])

  const updatePage = useCallback(
    (nextPage) => {
      beginFetch()
      setPage(nextPage)
    },
    [beginFetch],
  )

  const applyFilters = useCallback(
    (nextFilters) => {
      beginFetch()
      setPage(1)
      setFilters(nextFilters)
    },
    [beginFetch],
  )

  const resetFilters = useCallback(() => {
    beginFetch()
    setPage(1)
    setFilters({})
  }, [beginFetch])

  const reload = useCallback(() => {
    beginFetch()
    setReloadTick((t) => t + 1)
  }, [beginFetch])

  return {
    events,
    count,
    page,
    filters,
    loading,
    error,
    fieldErrors,
    setPage: updatePage,
    applyFilters,
    resetFilters,
    reload,
  }
}
