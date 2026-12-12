import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'
import MyBookingsPage from './MyBookingsPage.jsx'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

const BOOKING = {
  id: 1,
  event: {
    id: 10,
    name: 'Rock Night',
    venue: 'Main Arena',
    starts_at: '2099-12-20T18:00:00Z',
    code: 'ROCK01',
  },
  tickets: 2,
  total_price: '2000.00',
  status: 'confirmed',
  booked_at: '2026-12-10T10:00:00Z',
}

function renderPage() {
  return render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>,
  )
}

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
    })
  })

  it('shows loading skeleton then booking cards', async () => {
    let resolveFetch
    client.get.mockImplementationOnce(
      () => new Promise((resolve) => { resolveFetch = resolve }),
    )

    renderPage()
    expect(screen.getByTestId('bookings-skeleton')).toBeInTheDocument()

    resolveFetch({ data: { count: 1, results: [BOOKING] } })
    await waitFor(() => expect(screen.getByText('Rock Night')).toBeInTheDocument())
  })

  it('shows empty state with link to events page', async () => {
    client.get.mockResolvedValueOnce({ data: { count: 0, results: [] } })

    renderPage()
    await waitFor(() =>
      expect(screen.getByText(/you have no bookings yet/i)).toBeInTheDocument(),
    )
    expect(screen.getByRole('link', { name: /browse events/i })).toHaveAttribute('href', '/events')
  })

  it('shows error state with Retry button', async () => {
    const user = userEvent.setup()
    client.get
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ data: { count: 1, results: [BOOKING] } })

    renderPage()
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: /retry/i }))
    await waitFor(() => expect(screen.getByText('Rock Night')).toBeInTheDocument())
  })

  it('paginates to next page', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 15, results: [BOOKING] } })
      .mockResolvedValueOnce({
        data: {
          count: 15,
          results: [{ ...BOOKING, id: 2, event: { ...BOOKING.event, name: 'Jazz Evening' } }],
        },
      })

    renderPage()
    await waitFor(() => expect(screen.getByText('Rock Night')).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: /next/i }))
    await waitFor(() => expect(screen.getByText('Jazz Evening')).toBeInTheDocument())
  })

  it('cancels booking, shows success message, and displays server error on cancel failure', async () => {
    const user = userEvent.setup()
    client.get.mockResolvedValueOnce({
      data: {
        count: 2,
        results: [
          BOOKING,
          { ...BOOKING, id: 2, event: { ...BOOKING.event, id: 11, name: 'Jazz Evening' } },
        ],
      },
    })
    client.post
      .mockResolvedValueOnce({ data: { ...BOOKING, status: 'cancelled' } })
      .mockRejectedValueOnce({ response: { status: 400, data: { detail: 'Event already started.' } } })

    renderPage()
    await waitFor(() => expect(screen.getByText('Rock Night')).toBeInTheDocument())

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i })
    await user.click(cancelButtons[0])
    await user.click(screen.getByRole('button', { name: /confirm cancel/i }))

    await waitFor(() => expect(screen.getByText(/booking cancelled/i)).toBeInTheDocument())
    expect(screen.getByText('Cancelled')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel booking/i }))
    await user.click(screen.getByRole('button', { name: /confirm cancel/i }))

    await waitFor(() => expect(screen.getByText('Event already started.')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(screen.queryByText('Event already started.')).not.toBeInTheDocument()
  })

  it('keeps event name, venue, and date after cancel when API returns event id', async () => {
    const user = userEvent.setup()
    client.get.mockResolvedValueOnce({ data: { count: 1, results: [BOOKING] } })
    client.post.mockResolvedValueOnce({
      data: { ...BOOKING, event: 10, status: 'cancelled' },
    })

    renderPage()
    await waitFor(() => expect(screen.getByText('Rock Night')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /cancel booking/i }))
    await user.click(screen.getByRole('button', { name: /confirm cancel/i }))

    await waitFor(() => expect(screen.getByText('Cancelled')).toBeInTheDocument())
    expect(screen.getByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText('Main Arena')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })
})
