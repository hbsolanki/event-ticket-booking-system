import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
  setAccessToken,
} from './tokenStorage.js'

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns null when tokens are not stored', () => {
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('saves and retrieves access and refresh tokens', () => {
    saveTokens({ access: 'acc-123', refresh: 'ref-456' })
    expect(localStorage.getItem('access_token')).toBe('acc-123')
    expect(localStorage.getItem('refresh_token')).toBe('ref-456')
    expect(getAccessToken()).toBe('acc-123')
    expect(getRefreshToken()).toBe('ref-456')
  })

  it('updates only the access token with setAccessToken', () => {
    saveTokens({ access: 'old-acc', refresh: 'ref-456' })
    setAccessToken('new-acc')
    expect(getAccessToken()).toBe('new-acc')
    expect(getRefreshToken()).toBe('ref-456')
  })

  it('clears both tokens from localStorage', () => {
    saveTokens({ access: 'acc-123', refresh: 'ref-456' })
    clearTokens()
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })
})
