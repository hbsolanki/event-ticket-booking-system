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
})
