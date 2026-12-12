import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import LandingPage from './LandingPage.jsx'

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

function renderLanding() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  )
}

describe('LandingPage', () => {
  it('shows Get started and Sign in CTAs for logged-out visitors', () => {
    useAuth.mockReturnValue({ user: null, isAdmin: false, logout: vi.fn() })
    renderLanding()

    expect(
      screen.getByRole('heading', { name: /discover unforgettable events/i }),
    ).toBeInTheDocument()
    const getStartedLinks = screen.getAllByRole('link', { name: /get started/i })
    expect(getStartedLinks[0]).toHaveAttribute('href', '/register')
    const signInLinks = screen.getAllByRole('link', { name: /sign in/i })
    expect(signInLinks[0]).toHaveAttribute('href', '/login')
  })

  it('shows Go to events CTA linking to /events for logged-in users', () => {
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', name: 'Demo', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
    })
    renderLanding()

    const goToEventsLinks = screen.getAllByRole('link', { name: /go to events/i })
    expect(goToEventsLinks[0]).toHaveAttribute('href', '/events')
  })
})
