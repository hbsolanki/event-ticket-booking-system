import { act, renderHook, waitFor } from '@testing-library/react'
import client from '../api/client.js'
import { useEvents } from './useEvents.js'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
  },
}))

describe('useEvents', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads page 1 on mount and exposes events, count, page, and loading', async () => {
    client.get.mockResolvedValueOnce({
      data: { count: 12, results: [{ id: 1, name: 'Jazz Night' }] },
    })

    const { result } = renderHook(() => useEvents())

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.events).toEqual([{ id: 1, name: 'Jazz Night' }])
    expect(result.current.count).toBe(12)
    expect(result.current.page).toBe(1)
    expect(result.current.error).toBe('')
  })

  it('resets page to 1 when filters change and loads requested page on setPage', async () => {
    client.get.mockResolvedValue({
      data: { count: 20, results: [{ id: 2, name: 'Summit' }] },
    })

    const { result } = renderHook(() => useEvents())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setPage(2)
    })
    await waitFor(() => expect(result.current.page).toBe(2))
    expect(client.get).toHaveBeenLastCalledWith('/events', { params: { page: 2, page_size: 9 } })

    act(() => {
      result.current.applyFilters({ name: 'Summit' })
    })
    await waitFor(() => expect(result.current.page).toBe(1))
    expect(client.get).toHaveBeenLastCalledWith('/events/search', {
      params: { name: 'Summit', page: 1, page_size: 9 },
    })
  })

  it('sets readable error on failed request and supports reload', async () => {
    client.get.mockRejectedValueOnce(new Error('Network down'))

    const { result } = renderHook(() => useEvents())
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toMatch(/failed to load events/i)

    client.get.mockResolvedValueOnce({ data: { count: 1, results: [{ id: 5, name: 'Reloaded' }] } })
    act(() => {
      result.current.reload()
    })
    await waitFor(() => expect(result.current.events).toEqual([{ id: 5, name: 'Reloaded' }]))
    expect(result.current.error).toBe('')
  })

  it('ignores stale responses when an older request resolves after a newer one', async () => {
    let resolveFirst
    let resolveSecond
    client.get
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve
          }),
      )

    const { result } = renderHook(() => useEvents())

    act(() => {
      result.current.applyFilters({ category: 'sports' })
    })

    await act(async () => {
      resolveSecond({ data: { count: 1, results: [{ id: 20, name: 'Newer Event' }] } })
    })
    await waitFor(() => expect(result.current.events[0]?.name).toBe('Newer Event'))

    await act(async () => {
      resolveFirst({ data: { count: 1, results: [{ id: 10, name: 'Stale Event' }] } })
    })
    expect(result.current.events).toEqual([{ id: 20, name: 'Newer Event' }])
  })
})
