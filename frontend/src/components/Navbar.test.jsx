import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Navbar from './Navbar.jsx'

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

function renderNavbar() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Navbar />} />
        <Route path="/login" element={<div>Login Screen</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hides Admin link for normal users and logs out to /login', async () => {
    const mockLogout = vi.fn()
    const user = userEvent.setup()
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      isAdmin: false,
      logout: mockLogout,
    })

    renderNavbar()

    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /logout/i }))
    expect(mockLogout).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Login Screen')).toBeInTheDocument()
  })

  it('shows Admin link only for admin users', () => {
    useAuth.mockReturnValue({
      user: { id: 2, email: 'admin@example.com', role: 'admin' },
      isAdmin: true,
      logout: vi.fn(),
    })

    renderNavbar()

    expect(screen.getByRole('link', { name: /admin/i })).toHaveAttribute('href', '/admin')
  })
})
