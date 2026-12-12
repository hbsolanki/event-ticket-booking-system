import { act, render, screen, waitFor } from '@testing-library/react'
import { AuthProvider } from './AuthContext.jsx'
import { useAuth } from '../hooks/useAuth.js'
import client from '../api/client.js'
import { getAccessToken, getRefreshToken, saveTokens } from '../api/tokenStorage.js'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

function AuthConsumer({ onReady }) {
  const auth = useAuth()
  onReady?.(auth)
  return (
    <div>
      <span data-testid="loading">{String(auth.loading)}</span>
      <span data-testid="user">{auth.user ? auth.user.email : 'null'}</span>
      <span data-testid="admin">{String(auth.isAdmin)}</span>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('sets user to null and loading to false when no token is stored', async () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
    expect(screen.getByTestId('user')).toHaveTextContent('null')
    expect(screen.getByTestId('admin')).toHaveTextContent('false')
    expect(client.get).not.toHaveBeenCalled()
  })

  it('loads user from /auth/me when access token exists', async () => {
    saveTokens({ access: 'acc-1', refresh: 'ref-1' })
    client.get.mockResolvedValueOnce({
      data: { id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin' },
    })

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
    expect(client.get).toHaveBeenCalledWith('/auth/me')
    expect(screen.getByTestId('user')).toHaveTextContent('admin@example.com')
    expect(screen.getByTestId('admin')).toHaveTextContent('true')
  })

  it('clears tokens when /auth/me fails on load', async () => {
    saveTokens({ access: 'bad-acc', refresh: 'bad-ref' })
    client.get.mockRejectedValueOnce(new Error('Unauthorized'))

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
    expect(screen.getByTestId('user')).toHaveTextContent('null')
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('logs in, stores tokens, loads and returns user', async () => {
    let authRef
    client.post.mockResolvedValueOnce({ data: { access: 'acc-new', refresh: 'ref-new' } })
    client.get.mockResolvedValueOnce({
      data: { id: 2, email: 'user@example.com', name: 'User', role: 'user' },
    })

    render(
      <AuthProvider>
        <AuthConsumer onReady={(a) => (authRef = a)} />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    let loggedInUser
    await act(async () => {
      loggedInUser = await authRef.login('user@example.com', 'Password123!')
    })

    expect(loggedInUser.email).toBe('user@example.com')
    expect(getAccessToken()).toBe('acc-new')
    expect(getRefreshToken()).toBe('ref-new')
    expect(screen.getByTestId('user')).toHaveTextContent('user@example.com')
    expect(screen.getByTestId('admin')).toHaveTextContent('false')
  })

  it('rejects failed login and stores nothing', async () => {
    let authRef
    client.post.mockRejectedValueOnce(new Error('Invalid credentials'))

    render(
      <AuthProvider>
        <AuthConsumer onReady={(a) => (authRef = a)} />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    await expect(
      act(async () => {
        await authRef.login('user@example.com', 'wrong')
      }),
    ).rejects.toThrow()
    expect(getAccessToken()).toBeNull()
  })

  it('registers then logs in the new user', async () => {
    let authRef
    client.post
      .mockResolvedValueOnce({ data: { id: 3, email: 'new@example.com', name: 'New' } })
      .mockResolvedValueOnce({ data: { access: 'acc-3', refresh: 'ref-3' } })
    client.get.mockResolvedValueOnce({
      data: { id: 3, email: 'new@example.com', name: 'New', role: 'user' },
    })

    render(
      <AuthProvider>
        <AuthConsumer onReady={(a) => (authRef = a)} />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    await act(async () => {
      await authRef.register('new@example.com', 'Password123!', 'New')
    })

    expect(client.post).toHaveBeenNthCalledWith(1, '/auth/register', {
      email: 'new@example.com',
      password: 'Password123!',
      name: 'New',
    })
    expect(client.post).toHaveBeenNthCalledWith(2, '/auth/login', {
      email: 'new@example.com',
      password: 'Password123!',
    })
    expect(screen.getByTestId('user')).toHaveTextContent('new@example.com')
  })

  it('logout clears tokens and resets user to null', async () => {
    let authRef
    saveTokens({ access: 'acc', refresh: 'ref' })
    client.get.mockResolvedValueOnce({
      data: { id: 1, email: 'user@example.com', name: 'User', role: 'user' },
    })

    render(
      <AuthProvider>
        <AuthConsumer onReady={(a) => (authRef = a)} />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('user@example.com'))

    act(() => {
      authRef.logout()
    })

    expect(getAccessToken()).toBeNull()
    expect(screen.getByTestId('user')).toHaveTextContent('null')
  })

  it('throws clear error when useAuth is used outside AuthProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<AuthConsumer />)).toThrow(/AuthProvider/i)
    spy.mockRestore()
  })

  it('does not update state if unmounted while /auth/me is pending', async () => {
    saveTokens({ access: 'acc-1', refresh: 'ref-1' })
    let resolveMe
    client.get.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveMe = resolve
        }),
    )
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { unmount } = render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    )
    unmount()
    await act(async () => {
      resolveMe({ data: { id: 1, email: 'a@b.com', role: 'user' } })
    })

    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('updateUser replaces user in context without reloading', async () => {
    let authRef
    saveTokens({ access: 'acc', refresh: 'ref' })
    client.get.mockResolvedValueOnce({
      data: { id: 1, email: 'user@example.com', name: 'Old Name', role: 'user' },
    })

    render(
      <AuthProvider>
        <AuthConsumer onReady={(a) => (authRef = a)} />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('user@example.com'))

    act(() => {
      authRef.updateUser({ id: 1, email: 'user@example.com', name: 'Updated Name', role: 'user' })
    })

    expect(authRef.user.name).toBe('Updated Name')
  })
})
