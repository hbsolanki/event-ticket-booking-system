import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { AdminRoute, ProtectedRoute } from './ProtectedRoute.jsx'

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

function renderWithRouter(element, initialEntry = '/secret') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route path="/" element={<div>Home Screen</div>} />
        <Route path="/secret" element={element} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute & AdminRoute', () => {
  it('shows loading indicator while auth state is loading', () => {
    useAuth.mockReturnValue({ user: null, loading: true, isAdmin: false })
    renderWithRouter(
      <ProtectedRoute>
        <div>Private Content</div>
      </ProtectedRoute>,
    )
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('redirects anonymous users to /login', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false })
    renderWithRouter(
      <ProtectedRoute>
        <div>Private Content</div>
      </ProtectedRoute>,
    )
    expect(screen.getByText('Login Screen')).toBeInTheDocument()
  })

  it('renders children for authenticated users', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'u@example.com', role: 'user' },
      loading: false,
      isAdmin: false,
    })
    renderWithRouter(
      <ProtectedRoute>
        <div>Private Content</div>
      </ProtectedRoute>,
    )
    expect(screen.getByText('Private Content')).toBeInTheDocument()
  })

  it('AdminRoute redirects normal user to /', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'u@example.com', role: 'user' },
      loading: false,
      isAdmin: false,
    })
    renderWithRouter(
      <AdminRoute>
        <div>Admin Panel</div>
      </AdminRoute>,
    )
    expect(screen.getByText('Home Screen')).toBeInTheDocument()
  })

  it('AdminRoute lets admin users through', () => {
    useAuth.mockReturnValue({
      user: { id: 2, email: 'a@example.com', role: 'admin' },
      loading: false,
      isAdmin: true,
    })
    renderWithRouter(
      <AdminRoute>
        <div>Admin Panel</div>
      </AdminRoute>,
    )
    expect(screen.getByText('Admin Panel')).toBeInTheDocument()
  })

  it('AdminRoute shows loading indicator while loading', () => {
    useAuth.mockReturnValue({ user: null, loading: true, isAdmin: false })
    renderWithRouter(
      <AdminRoute>
        <div>Admin Panel</div>
      </AdminRoute>,
    )
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('AdminRoute redirects anonymous user to /login', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAdmin: false })
    renderWithRouter(
      <AdminRoute>
        <div>Admin Panel</div>
      </AdminRoute>,
    )
    expect(screen.getByText('Login Screen')).toBeInTheDocument()
  })
})
