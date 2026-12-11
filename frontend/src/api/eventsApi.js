import client from './client.js'

function cleanFilters(filters = {}) {
  const cleaned = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== null && value !== undefined) {
      cleaned[key] = value
    }
  }
  return cleaned
}

export async function listEvents({ page = 1, pageSize = 9 } = {}) {
  const response = await client.get('/events', {
    params: { page, page_size: pageSize },
  })
  return response.data
}

export async function searchEvents({ filters = {}, page = 1, pageSize = 9 } = {}) {
  const cleaned = cleanFilters(filters)
  const response = await client.get('/events/search', {
    params: { ...cleaned, page, page_size: pageSize },
  })
  return response.data
}

export async function fetchEvents({ filters = {}, page = 1, pageSize = 9 } = {}) {
  const cleaned = cleanFilters(filters)
  if (Object.keys(cleaned).length > 0) {
    return searchEvents({ filters: cleaned, page, pageSize })
  }
  return listEvents({ page, pageSize })
}
