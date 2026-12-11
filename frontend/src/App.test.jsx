import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { useAuth } from './context/AuthContext.jsx'

vi.mock('./context/AuthContext.jsx', () => ({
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

  it('renders Upcoming events heading at / for authenticated user', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      loading: false,
      isAdmin: false,
      logout: vi.fn(),
    })
    renderApp('/')
    expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
  })
})
