import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookingModal from './BookingModal.jsx'

const SAMPLE_EVENT = {
  id: 1,
  code: 'CONF01',
  name: 'PyCon Summit',
  venue: 'Convention Center',
  category: 'conference',
  starts_at: '2026-12-22T10:00:00Z',
  ticket_price: '500.00',
  seats_available: 15,
  has_started: false,
  is_sold_out: false,
}

describe('BookingModal', () => {
  it('does not render when closed', () => {
    const { container } = render(
      <BookingModal
        isOpen={false}
        event={SAMPLE_EVENT}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders accessible dialog, moves focus inside, and updates total price live up to seats_available', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    render(
      <BookingModal
        isOpen
        event={{ ...SAMPLE_EVENT, seats_available: 12 }}
        onConfirm={onConfirm}
        onClose={vi.fn()}
      />,
    )

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleName(/pycon summit/i)
    expect(dialog.contains(document.activeElement)).toBe(true)

    const priceRow = screen.getByText(/price per ticket/i).closest('p')
    expect(within(priceRow).getByText(/₹500\.00/)).toBeInTheDocument()
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹500.00')
    const minusBtn = screen.getByRole('button', { name: /decrease tickets/i })
    const plusBtn = screen.getByRole('button', { name: /increase tickets/i })
    expect(minusBtn).toBeDisabled()
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('1')

    // Increment past 10 up to seats_available (12) — no artificial 10-ticket cap
    for (let i = 1; i < 12; i += 1) {
      await user.click(plusBtn)
    }
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('12')
    expect(plusBtn).toBeDisabled()
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹6,000.00')

    await user.click(minusBtn)
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('11')
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹5,500.00')

    await user.click(screen.getByRole('button', { name: /confirm booking/i }))
    expect(onConfirm).toHaveBeenCalledWith(11)
  })

  it('displays server error without closing and disables confirm while submitting', () => {
    render(
      <BookingModal
        isOpen
        event={SAMPLE_EVENT}
        submitting
        error="Only 3 seats remaining."
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Only 3 seats remaining.')
    expect(screen.getByRole('button', { name: /confirming|confirm booking/i })).toBeDisabled()
  })

  it('closes on Escape key and Cancel button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <BookingModal
        isOpen
        event={SAMPLE_EVENT}
        onConfirm={vi.fn()}
        onClose={onClose}
      />,
    )

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('traps Tab and Shift+Tab focus within the dialog and unmounts cleanly', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <BookingModal
        isOpen
        event={SAMPLE_EVENT}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    const closeBtn = screen.getByRole('button', { name: /close modal/i })
    const confirmBtn = screen.getByRole('button', { name: /confirm booking/i })

    expect(closeBtn).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(confirmBtn).toHaveFocus()

    await user.keyboard('{Tab}')
    expect(closeBtn).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: /increase tickets/i })).toHaveFocus()

    unmount()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
