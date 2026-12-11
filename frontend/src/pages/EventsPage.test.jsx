import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'
import EventsPage from './EventsPage.jsx'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
  },
}))

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

const SAMPLE_EVENT = {
  id: 1,
  code: 'CONF01',
  name: 'PyCon Summit',
  venue: 'Convention Center',
  category: 'conference',
  starts_at: '2026-12-22T10:00:00Z',
  ticket_price: '999.00',
  seats_available: 50,
  has_started: false,
  is_sold_out: false,
}

function renderEventsPage() {
  return render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>,
  )
}

describe('EventsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({
      user: { id: 1, email: 'user@example.com', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
    })
  })

  it('shows loading skeleton then event cards with Upcoming events heading', async () => {
    let resolveEvents
    client.get.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveEvents = resolve
        }),
    )

    renderEventsPage()

    expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    expect(screen.getByTestId('events-skeleton')).toBeInTheDocument()

    resolveEvents({ data: { count: 1, results: [SAMPLE_EVENT] } })
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())
  })

  it('shows empty state with Reset button and reloads on Reset', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 0, results: [] } })
      .mockResolvedValueOnce({ data: { count: 1, results: [SAMPLE_EVENT] } })

    renderEventsPage()

    await waitFor(() =>
      expect(screen.getByText(/no events match your filters/i)).toBeInTheDocument(),
    )
    await user.click(screen.getByRole('button', { name: /reset filters/i }))
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())
  })

  it('shows error state with Retry button on failure', async () => {
    const user = userEvent.setup()
    client.get
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ data: { count: 1, results: [SAMPLE_EVENT] } })

    renderEventsPage()

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: /retry/i }))
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())
  })

  it('applies filters, displays server 400 field errors, and paginates', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 15, results: [SAMPLE_EVENT] } })
      .mockRejectedValueOnce({
        response: { status: 400, data: { min_price: ['Must be non-negative'] } },
      })
      .mockResolvedValueOnce({
        data: { count: 15, results: [{ ...SAMPLE_EVENT, id: 2, name: 'Page 2 Event' }] },
      })

    renderEventsPage()
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())

    await user.type(screen.getByLabelText(/min price/i), '-5')
    await user.click(screen.getByRole('button', { name: /apply/i }))
    await waitFor(() => expect(screen.getByText(/must be non-negative/i)).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /next/i }))
    await waitFor(() => expect(screen.getByText('Page 2 Event')).toBeInTheDocument())
  })
})
