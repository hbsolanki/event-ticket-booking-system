import client from './client.js'
import { clearTokens, getAccessToken, saveTokens } from './tokenStorage.js'

function makeAxiosError(status, config, data = {}) {
  const error = new Error(`Request failed with status ${status}`)
  error.isAxiosError = true
  error.config = config
  error.response = { status, data, headers: {}, config }
  return error
}

describe('api client', () => {
  const originalAdapter = client.defaults.adapter

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    client.defaults.adapter = originalAdapter
    vi.restoreAllMocks()
  })

  it('configures baseURL from VITE_API_BASE_URL or default', () => {
    const expected = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    expect(client.defaults.baseURL).toBe(expected)
  })

  it('attaches Authorization Bearer header when access token exists', async () => {
    saveTokens({ access: 'token-abc', refresh: 'ref-1' })
    const adapter = vi.fn(async (config) => ({
      data: { ok: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }))
    client.defaults.adapter = adapter

    await client.get('/events')

    expect(adapter).toHaveBeenCalledTimes(1)
    expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer token-abc')
  })

  it('omits Authorization header when no access token is stored', async () => {
    clearTokens()
    const adapter = vi.fn(async (config) => ({
      data: {},
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }))
    client.defaults.adapter = adapter

    await client.get('/events')

    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined()
  })

  it('refreshes token once on 401 and retries original request', async () => {
    saveTokens({ access: 'expired-acc', refresh: 'valid-ref' })
    let eventCalls = 0
    const adapter = vi.fn(async (config) => {
      if (config.url === '/auth/refresh') {
        return {
          data: { access: 'fresh-acc' },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }
      eventCalls += 1
      if (eventCalls === 1) {
        throw makeAxiosError(401, config)
      }
      return {
        data: { items: [1, 2] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    })
    client.defaults.adapter = adapter

    const response = await client.get('/events')

    expect(response.data).toEqual({ items: [1, 2] })
    expect(getAccessToken()).toBe('fresh-acc')
    const refreshCalls = adapter.mock.calls.filter(([cfg]) => cfg.url === '/auth/refresh')
    expect(refreshCalls).toHaveLength(1)
    expect(adapter.mock.calls[2][0].headers.Authorization).toBe('Bearer fresh-acc')
  })

  it('clears tokens and rejects if refresh fails', async () => {
    saveTokens({ access: 'expired-acc', refresh: 'bad-ref' })
    const adapter = vi.fn(async (config) => {
      if (config.url === '/auth/refresh') {
        throw makeAxiosError(401, config, { detail: 'Token expired' })
      }
      throw makeAxiosError(401, config)
    })
    client.defaults.adapter = adapter

    await expect(client.get('/events')).rejects.toThrow()
    expect(getAccessToken()).toBeNull()
  })

  it('never retries 401 on /auth/login or /auth/refresh', async () => {
    saveTokens({ access: 'acc', refresh: 'ref' })
    const adapter = vi.fn(async (config) => {
      throw makeAxiosError(401, config)
    })
    client.defaults.adapter = adapter

    await expect(client.post('/auth/login', { email: 'a@b.com', password: 'x' })).rejects.toThrow()
    await expect(client.post('/auth/refresh', { refresh: 'ref' })).rejects.toThrow()
    expect(adapter).toHaveBeenCalledTimes(2)
  })

  it('rejects non-401 errors unchanged without refreshing', async () => {
    saveTokens({ access: 'acc', refresh: 'ref' })
    const adapter = vi.fn(async (config) => {
      throw makeAxiosError(400, config, { email: ['Invalid'] })
    })
    client.defaults.adapter = adapter

    await expect(client.get('/events')).rejects.toMatchObject({ response: { status: 400 } })
    expect(adapter).toHaveBeenCalledTimes(1)
  })
})
