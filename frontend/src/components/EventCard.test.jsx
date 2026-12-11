import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventCard from './EventCard.jsx'

const BASE_EVENT = {
  id: 1,
  code: 'JAZZ01',
  name: 'Midnight Jazz',
  venue: 'Blue Note',
  category: 'concert',
  starts_at: '2026-12-20T18:30:00Z',
  ticket_price: '1500.00',
  seats_available: 40,
  has_started: false,
  is_sold_out: false,
}

describe('EventCard', () => {
  it('renders event details, category badge, formatted price, and enabled Book button', async () => {
    const onBook = vi.fn()
    const user = userEvent.setup()

    render(<EventCard event={BASE_EVENT} onBook={onBook} />)

    expect(screen.getByText('Midnight Jazz')).toBeInTheDocument()
    expect(screen.getByText('Blue Note')).toBeInTheDocument()
    expect(screen.getByText('Concert')).toBeInTheDocument()
    expect(screen.getByText('₹1,500.00')).toBeInTheDocument()
    expect(screen.getByText(/40 seats left/i)).toBeInTheDocument()
    expect(screen.queryByText(/few seats left/i)).not.toBeInTheDocument()

    const bookButton = screen.getByRole('button', { name: /^book$/i })
    expect(bookButton).toBeEnabled()
    await user.click(bookButton)
    expect(onBook).toHaveBeenCalledWith(BASE_EVENT)
  })

  it('shows Few seats left hint when 1 to 10 seats remain', () => {
    render(<EventCard event={{ ...BASE_EVENT, seats_available: 8 }} onBook={vi.fn()} />)
    expect(screen.getByText(/few seats left/i)).toBeInTheDocument()
  })

  it('disables button and labels Sold out when is_sold_out is true', () => {
    render(
      <EventCard
        event={{ ...BASE_EVENT, seats_available: 0, is_sold_out: true }}
        onBook={vi.fn()}
      />,
    )
    const button = screen.getByRole('button', { name: /sold out/i })
    expect(button).toBeDisabled()
  })

  it('disables button and labels Started when has_started is true', () => {
    render(<EventCard event={{ ...BASE_EVENT, has_started: true }} onBook={vi.fn()} />)
    const button = screen.getByRole('button', { name: /started/i })
    expect(button).toBeDisabled()
  })
})
