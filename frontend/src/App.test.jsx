import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { useAuth } from './hooks/useAuth.js'

vi.mock('./hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

function renderApp(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App routing', () => {
  it('renders login form at /login', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false, login: vi.fn() })
    renderApp('/login')
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  it('redirects anonymous user from / to login form', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false, login: vi.fn() })
    renderApp('/')
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('renders Upcoming events heading at / for authenticated user and shows My bookings link', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      loading: false,
      isAdmin: false,
      logout: vi.fn(),
    })
    renderApp('/')
    expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /my bookings/i })).toHaveAttribute(
      'href',
      '/my-bookings',
    )
  })

  it('redirects anonymous user from /my-bookings to /login and renders page when authenticated', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false, login: vi.fn() })
    const { unmount } = renderApp('/my-bookings')
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    unmount()

    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      loading: false,
      isAdmin: false,
      logout: vi.fn(),
    })
    renderApp('/my-bookings')
    expect(screen.getByRole('heading', { name: /my bookings/i })).toBeInTheDocument()
  })

  it('guards /admin for admin users only and shows Admin link only for admins', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false, login: vi.fn() })
    const { unmount: unmountAnon } = renderApp('/admin')
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    unmountAnon()

    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      loading: false,
      isAdmin: false,
      logout: vi.fn(),
    })
    const { unmount: unmountUser } = renderApp('/admin')
    expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^admin$/i })).not.toBeInTheDocument()
    unmountUser()

    useAuth.mockReturnValue({
      user: { id: 2, email: 'admin@example.com', role: 'admin' },
      loading: false,
      isAdmin: true,
      logout: vi.fn(),
    })
    renderApp('/admin')
    expect(screen.getByRole('heading', { name: /manage events/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^admin$/i })).toHaveAttribute('href', '/admin')
  })

  it('redirects anonymous user from /profile to /login and renders ProfilePage for authenticated user', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false, login: vi.fn() })
    const { unmount } = renderApp('/profile')
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    unmount()

    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', name: 'Demo', role: 'user' },
      loading: false,
      isAdmin: false,
      logout: vi.fn(),
      updateUser: vi.fn(),
    })
    renderApp('/profile')
    expect(screen.getByRole('heading', { name: /profile/i })).toBeInTheDocument()
  })
})
