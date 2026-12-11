import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LoginPage from './LoginPage.jsx'

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<div>Register Screen</div>} />
        <Route path="/" element={<div>Events Home</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  const mockLogin = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ user: null, loading: false, login: mockLogin })
  })

  it('renders email, password, submit button, and register link', () => {
    renderLogin()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in|log in/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /register|sign up|create account/i })).toHaveAttribute(
      'href',
      '/register',
    )
  })

  it('shows validation errors when fields are empty without calling login', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole('button', { name: /sign in|log in/i }))

    expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/password is required/i)).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it('calls login and navigates to / on success', async () => {
    const user = userEvent.setup()
    mockLogin.mockResolvedValueOnce({ id: 1, email: 'a@b.com', role: 'user' })
    renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'a@b.com')
    await user.type(screen.getByLabelText(/password/i), 'Password123!')
    await user.click(screen.getByRole('button', { name: /sign in|log in/i }))

    await waitFor(() => expect(screen.getByText('Events Home')).toBeInTheDocument())
    expect(mockLogin).toHaveBeenCalledWith('a@b.com', 'Password123!')
  })

  it('shows server error message on 401', async () => {
    const user = userEvent.setup()
    mockLogin.mockRejectedValueOnce({
      response: { status: 401, data: { detail: 'No active account found' } },
    })
    renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'a@b.com')
    await user.type(screen.getByLabelText(/password/i), 'wrong')
    await user.click(screen.getByRole('button', { name: /sign in|log in/i }))

    await waitFor(() =>
      expect(screen.getByText(/no active account found/i)).toBeInTheDocument(),
    )
  })

  it('disables submit button while submitting', async () => {
    const user = userEvent.setup()
    let resolveLogin
    mockLogin.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve
        }),
    )
    renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'a@b.com')
    await user.type(screen.getByLabelText(/password/i), 'Password123!')
    const button = screen.getByRole('button', { name: /sign in|log in/i })
    await user.click(button)

    expect(button).toBeDisabled()
    resolveLogin({ id: 1, email: 'a@b.com' })
    await waitFor(() => expect(screen.getByText('Events Home')).toBeInTheDocument())
  })

  it('redirects already logged-in user to /', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'a@b.com', role: 'user' },
      loading: false,
      login: mockLogin,
    })
    renderLogin()
    expect(screen.getByText('Events Home')).toBeInTheDocument()
  })

  it('shows fallback error message on network or unexpected error', async () => {
    const user = userEvent.setup()
    mockLogin.mockRejectedValueOnce(new Error('Network Error'))
    renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'a@b.com')
    await user.type(screen.getByLabelText(/password/i), 'Password123!')
    await user.click(screen.getByRole('button', { name: /sign in|log in/i }))

    await waitFor(() =>
      expect(screen.getByText(/unable to sign in/i)).toBeInTheDocument(),
    )
  })
})
