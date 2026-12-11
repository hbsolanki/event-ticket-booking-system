import { useCallback, useEffect, useState } from 'react'
import { addSeats, createEvent, deleteEvent, updateEvent } from '../api/adminEventsApi.js'
import { listEvents } from '../api/eventsApi.js'
import { ADMIN_EVENT_MESSAGES, EVENT_MESSAGES, EVENTS_PAGE_SIZE } from '../constants.js'
import { useLatestRequest } from './useLatestRequest.js'

/** Manage admin event listing, pagination, and CRUD/add-seats mutations. */
export function useAdminEvents(pageSize = EVENTS_PAGE_SIZE) {
  const [events, setEvents] = useState([])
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

    listEvents({ page, pageSize })
      .then((data) => {
        if (!isLatest(currentId)) {
          return
        }
        setEvents(data.results || [])
        setCount(data.count || 0)
      })
      .catch(() => {
        if (!isLatest(currentId)) {
          return
        }
        setError(EVENT_MESSAGES.LOAD_FAILED)
      })
      .finally(() => {
        if (isLatest(currentId)) {
          setLoading(false)
        }
      })
  }, [page, pageSize, reloadTick, nextRequestId, isLatest])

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

  const refresh = useCallback(async () => {
    const currentId = nextRequestId()
    const data = await listEvents({ page, pageSize })
    if (isLatest(currentId)) {
      setEvents(data.results || [])
      setCount(data.count || 0)
    }
  }, [page, pageSize, nextRequestId, isLatest])

  async function runMutation(fn, fallbackMessage) {
    try {
      await fn()
      await refresh()
      return { ok: true }
    } catch (err) {
      const data = err?.response?.data
      if (err?.response?.status === 400 && data && typeof data === 'object' && !data.detail) {
        return { ok: false, fieldErrors: data, error: fallbackMessage }
      }
      return {
        ok: false,
        fieldErrors: {},
        error: data?.detail || fallbackMessage,
      }
    }
  }

  const create = useCallback(
    (payload) => runMutation(() => createEvent(payload), ADMIN_EVENT_MESSAGES.CREATE_FAILED),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refresh],
  )

  const update = useCallback(
    (id, payload) =>
      runMutation(() => updateEvent(id, payload), ADMIN_EVENT_MESSAGES.UPDATE_FAILED),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refresh],
  )

  const remove = useCallback(
    (id) => runMutation(() => deleteEvent(id), ADMIN_EVENT_MESSAGES.DELETE_FAILED),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refresh],
  )

  const addEventSeats = useCallback(
    (id, seats) => runMutation(() => addSeats(id, seats), ADMIN_EVENT_MESSAGES.ADD_SEATS_FAILED),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refresh],
  )

  return {
    events,
    count,
    page,
    loading,
    error,
    setPage: updatePage,
    reload,
    create,
    update,
    remove,
    addSeats: addEventSeats,
  }
}
