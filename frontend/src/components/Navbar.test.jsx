import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Navbar from './Navbar.jsx'

vi.mock('../hooks/useAuth.js', () => ({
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

    expect(screen.queryByRole('link', { name: /^admin$/i })).not.toBeInTheDocument()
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

    expect(screen.getByRole('link', { name: /^admin$/i })).toHaveAttribute('href', '/admin')
  })

  it('shows user name linking to /profile and falls back to email when name is empty', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', name: 'Alice', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
    })

    const { rerender } = renderNavbar()
    expect(screen.getByRole('link', { name: 'Alice' })).toHaveAttribute('href', '/profile')

    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', name: '', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
    })
    rerender(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Navbar />} />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'user@example.com' })).toHaveAttribute(
      'href',
      '/profile',
    )
  })

  it('toggles mobile menu by keyboard and closes on Escape', async () => {
    const user = userEvent.setup()
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', name: 'Alice', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
    })

    renderNavbar()

    const toggleBtn = screen.getByRole('button', { name: /toggle navigation menu/i })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).not.toBeInTheDocument()
  })
})
