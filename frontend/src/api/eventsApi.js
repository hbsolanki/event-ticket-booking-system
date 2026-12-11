import { API_ENDPOINTS, EVENTS_PAGE_SIZE } from '../constants.js'
import client from './client.js'

/** Remove empty, null, or undefined filter entries. */
function cleanFilters(filters = {}) {
  const cleaned = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== null && value !== undefined) {
      cleaned[key] = value
    }
  }
  return cleaned
}

/** Fetch paginated upcoming events without filters. */
export async function listEvents({ page = 1, pageSize = EVENTS_PAGE_SIZE } = {}) {
  const response = await client.get(API_ENDPOINTS.EVENTS, {
    params: { page, page_size: pageSize },
  })
  return response.data
}

/** Search upcoming events with non-empty filter parameters. */
export async function searchEvents({
  filters = {},
  page = 1,
  pageSize = EVENTS_PAGE_SIZE,
} = {}) {
  const cleaned = cleanFilters(filters)
  const response = await client.get(API_ENDPOINTS.EVENT_SEARCH, {
    params: { ...cleaned, page, page_size: pageSize },
  })
  return response.data
}

/** Fetch events using /events/search when filters exist, otherwise /events. */
export async function fetchEvents({
  filters = {},
  page = 1,
  pageSize = EVENTS_PAGE_SIZE,
} = {}) {
  const cleaned = cleanFilters(filters)
  if (Object.keys(cleaned).length > 0) {
    return searchEvents({ filters: cleaned, page, pageSize })
  }
  return listEvents({ page, pageSize })
}
