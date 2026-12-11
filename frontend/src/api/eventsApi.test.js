import client from './client.js'
import { fetchEvents, listEvents, searchEvents } from './eventsApi.js'

vi.mock('./client.js', () => ({
  default: {
    get: vi.fn(),
  },
}))

describe('eventsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('listEvents calls GET /events with page and page_size', async () => {
    client.get.mockResolvedValueOnce({ data: { count: 0, results: [] } })

    const data = await listEvents({ page: 2, pageSize: 9 })

    expect(client.get).toHaveBeenCalledWith('/events', { params: { page: 2, page_size: 9 } })
    expect(data).toEqual({ count: 0, results: [] })
  })

  it('searchEvents calls GET /events/search and drops empty filters', async () => {
    client.get.mockResolvedValueOnce({ data: { count: 1, results: [{ id: 1 }] } })

    const data = await searchEvents({
      filters: { name: 'jazz', venue: '', category: '', min_price: '500', max_price: null },
      page: 1,
      pageSize: 9,
    })

    expect(client.get).toHaveBeenCalledWith('/events/search', {
      params: { name: 'jazz', min_price: '500', page: 1, page_size: 9 },
    })
    expect(data.count).toBe(1)
  })

  it('fetchEvents uses /events when no filter is set and /events/search when a filter is set', async () => {
    client.get.mockResolvedValue({ data: { count: 0, results: [] } })

    await fetchEvents({ filters: { name: '', category: '' }, page: 1, pageSize: 9 })
    expect(client.get).toHaveBeenNthCalledWith(1, '/events', {
      params: { page: 1, page_size: 9 },
    })

    await fetchEvents({ filters: { category: 'concert' }, page: 1, pageSize: 9 })
    expect(client.get).toHaveBeenNthCalledWith(2, '/events/search', {
      params: { category: 'concert', page: 1, page_size: 9 },
    })
  })
})
