import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookingCard from './BookingCard.jsx'

const CONFIRMED_FUTURE_BOOKING = {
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

describe('BookingCard', () => {
  it('shows booking details and asks confirmation before calling onCancel', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<BookingCard booking={CONFIRMED_FUTURE_BOOKING} onCancel={onCancel} />)

    expect(screen.getByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText('Main Arena')).toBeInTheDocument()
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument()
    expect(screen.getByText(/₹2,000\.00/)).toBeInTheDocument()
    expect(screen.getByText('Confirmed')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel booking/i }))
    expect(onCancel).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /confirm cancel/i }))
    expect(onCancel).toHaveBeenCalledWith(CONFIRMED_FUTURE_BOOKING)
  })

  it('renders Cancelled badge and no Cancel button for cancelled bookings', () => {
    render(
      <BookingCard
        booking={{ ...CONFIRMED_FUTURE_BOOKING, status: 'cancelled' }}
        onCancel={vi.fn()}
      />,
    )

    expect(screen.getByText('Cancelled')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })

  it('hides Cancel button when event has already started', () => {
    render(
      <BookingCard
        booking={{
          ...CONFIRMED_FUTURE_BOOKING,
          event: { ...CONFIRMED_FUTURE_BOOKING.event, starts_at: '2020-01-01T10:00:00Z' },
        }}
        onCancel={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })

  it('closes cancel confirmation when Keep is clicked without calling onCancel', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<BookingCard booking={CONFIRMED_FUTURE_BOOKING} onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: /cancel booking/i }))
    await user.click(screen.getByRole('button', { name: /keep/i }))

    expect(onCancel).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /cancel booking/i })).toBeInTheDocument()
  })

  it('renders safely when event is missing or a non-object id', () => {
    const { rerender } = render(
      <BookingCard
        booking={{ ...CONFIRMED_FUTURE_BOOKING, event: 10, status: 'cancelled' }}
        onCancel={vi.fn()}
      />,
    )
    expect(screen.getByText('Event')).toBeInTheDocument()
    expect(screen.getByText('Cancelled')).toBeInTheDocument()

    rerender(
      <BookingCard
        booking={{ ...CONFIRMED_FUTURE_BOOKING, event: null, status: 'cancelled' }}
        onCancel={vi.fn()}
      />,
    )
    expect(screen.getByText('Event')).toBeInTheDocument()
  })
})
