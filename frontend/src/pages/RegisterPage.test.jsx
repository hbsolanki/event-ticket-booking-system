import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import RegisterPage from './RegisterPage.jsx'

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route path="/" element={<div>Events Home</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RegisterPage', () => {
  const mockRegister = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ user: null, loading: false, register: mockRegister })
  })

  it('renders name, email, password fields and login link', () => {
    renderRegister()
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /sign in|log in/i })).toHaveAttribute('href', '/login')
  })

  it('validates name, email format, and password length client-side', async () => {
    const user = userEvent.setup()
    renderRegister()

    await user.click(screen.getByRole('button', { name: /create account|register|sign up/i }))
    expect(screen.getByText(/name is required/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText(/name/i), 'Alice')
    await user.type(screen.getByLabelText(/email/i), 'invalid-email')
    await user.type(screen.getByLabelText(/password/i), 'short')
    await user.click(screen.getByRole('button', { name: /create account|register|sign up/i }))

    expect(screen.getByText(/valid email/i)).toBeInTheDocument()
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('calls register and navigates to / on success', async () => {
    const user = userEvent.setup()
    mockRegister.mockResolvedValueOnce({ id: 1, email: 'alice@example.com', role: 'user' })
    renderRegister()

    await user.type(screen.getByLabelText(/name/i), 'Alice')
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'Password123!')
    await user.click(screen.getByRole('button', { name: /create account|register|sign up/i }))

    await waitFor(() => expect(screen.getByText('Events Home')).toBeInTheDocument())
    expect(mockRegister).toHaveBeenCalledWith('alice@example.com', 'Password123!', 'Alice')
  })

  it('displays 400 field errors next to matching fields', async () => {
    const user = userEvent.setup()
    mockRegister.mockRejectedValueOnce({
      response: {
        status: 400,
        data: {
          email: ['A user with this email already exists.'],
          password: ['Password is too common.'],
        },
      },
    })
    renderRegister()

    await user.type(screen.getByLabelText(/name/i), 'Alice')
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'Password123!')
    await user.click(screen.getByRole('button', { name: /create account|register|sign up/i }))

    await waitFor(() =>
      expect(screen.getByText(/user with this email already exists/i)).toBeInTheDocument(),
    )
    expect(screen.getByText(/password is too common/i)).toBeInTheDocument()
  })

  it('redirects already logged-in user to /', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'a@b.com', role: 'user' },
      loading: false,
      register: mockRegister,
    })
    renderRegister()
    expect(screen.getByText('Events Home')).toBeInTheDocument()
  })

  it('shows detail or fallback message on non-field errors', async () => {
    const user = userEvent.setup()
    mockRegister.mockRejectedValueOnce({ response: { status: 400, data: { detail: 'Blocked' } } })
    renderRegister()

    await user.type(screen.getByLabelText(/name/i), 'Alice')
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'Password123!')
    await user.click(screen.getByRole('button', { name: /create account|register|sign up/i }))

    await waitFor(() => expect(screen.getByText(/blocked/i)).toBeInTheDocument())

    mockRegister.mockRejectedValueOnce(new Error('Network Error'))
    await user.click(screen.getByRole('button', { name: /create account|register|sign up/i }))

    await waitFor(() => expect(screen.getByText(/registration failed/i)).toBeInTheDocument())
  })
})
