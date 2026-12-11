import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'
import EventsPage from './EventsPage.jsx'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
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

  it('opens booking modal, confirms booking, shows success message, and reloads events', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 1, results: [SAMPLE_EVENT] } })
      .mockResolvedValueOnce({
        data: { count: 1, results: [{ ...SAMPLE_EVENT, seats_available: 48 }] },
      })
    client.post.mockResolvedValueOnce({
      data: { id: 99, event: SAMPLE_EVENT, tickets: 2, total_price: '1998.00', status: 'confirmed' },
    })

    renderEventsPage()
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /^book$/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /increase tickets/i }))
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(client.post).toHaveBeenCalledWith('/events/1/book', { tickets: 2 })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText(/booked 2 ticket\(s\)/i)).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText(/48 seats left/i)).toBeInTheDocument())
  })

  it('keeps booking modal open with server error and keeps sold-out/started buttons disabled', async () => {
    const user = userEvent.setup()
    client.get.mockResolvedValueOnce({
      data: {
        count: 3,
        results: [
          SAMPLE_EVENT,
          { ...SAMPLE_EVENT, id: 2, name: 'Sold Out Show', is_sold_out: true, seats_available: 0 },
          { ...SAMPLE_EVENT, id: 3, name: 'Started Show', has_started: true },
        ],
      },
    })
    client.post.mockRejectedValueOnce({
      response: { status: 400, data: { tickets: ['Not enough seats available.'] } },
    })

    renderEventsPage()
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /^book$/i }))
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    await waitFor(() =>
      expect(screen.getByRole('dialog')).toBeInTheDocument(),
    )
    expect(screen.getByText('Not enough seats available.')).toBeInTheDocument()
  })

  it('closes modal on Cancel and allows dismissing the booking success banner', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 1, results: [SAMPLE_EVENT] } })
      .mockResolvedValueOnce({ data: { count: 1, results: [SAMPLE_EVENT] } })
    client.post.mockResolvedValueOnce({
      data: { id: 100, event: SAMPLE_EVENT, tickets: 1, total_price: '999.00', status: 'confirmed' },
    })

    renderEventsPage()
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /^book$/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(client.post).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /^book$/i }))
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))
    await waitFor(() => expect(screen.getByText(/booked 1 ticket\(s\)/i)).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(screen.queryByText(/booked 1 ticket\(s\)/i)).not.toBeInTheDocument()
  })

  it('displays detail or fallback error in booking modal on non-field failure', async () => {
    const user = userEvent.setup()
    client.get.mockResolvedValueOnce({ data: { count: 1, results: [SAMPLE_EVENT] } })
    client.post
      .mockRejectedValueOnce({ response: { status: 400, data: { detail: 'Event has started.' } } })
      .mockRejectedValueOnce(new Error('Network error'))

    renderEventsPage()
    await waitFor(() => expect(screen.getByText('PyCon Summit')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /^book$/i }))
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))
    await waitFor(() => expect(screen.getByText('Event has started.')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /confirm booking/i }))
    await waitFor(() =>
      expect(screen.getByText(/booking failed\. please try again\./i)).toBeInTheDocument(),
    )
  })
})
