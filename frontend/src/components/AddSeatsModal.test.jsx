import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddSeatsModal from './AddSeatsModal.jsx'

const SAMPLE_EVENT = {
  id: 1,
  name: 'PyCon Summit',
  seats_available: 25,
}

describe('AddSeatsModal', () => {
  it('does not render when closed and shows event name and current seats when open', () => {
    const { container, rerender } = render(
      <AddSeatsModal isOpen={false} event={SAMPLE_EVENT} onConfirm={vi.fn()} onClose={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()

    rerender(
      <AddSeatsModal isOpen event={SAMPLE_EVENT} onConfirm={vi.fn()} onClose={vi.fn()} />,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText(/pycon summit/i)).toBeInTheDocument()
    expect(screen.getByText(/25/)).toBeInTheDocument()
  })

  it('validates whole number >= 1 and calls onConfirm with integer', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    render(<AddSeatsModal isOpen event={SAMPLE_EVENT} onConfirm={onConfirm} onClose={vi.fn()} />)

    const input = screen.getByLabelText(/seats to add/i)
    await user.clear(input)
    await user.type(input, '0')
    await user.click(screen.getByRole('button', { name: /add seats/i }))
    expect(screen.getByText(/whole number of at least 1/i)).toBeInTheDocument()
    expect(onConfirm).not.toHaveBeenCalled()

    await user.clear(input)
    await user.type(input, '1.5')
    await user.click(screen.getByRole('button', { name: /add seats/i }))
    expect(screen.getByText(/whole number of at least 1/i)).toBeInTheDocument()

    await user.clear(input)
    await user.type(input, '15')
    await user.click(screen.getByRole('button', { name: /add seats/i }))
    expect(onConfirm).toHaveBeenCalledWith(15)
  })

  it('shows server error without closing and closes on Escape and Cancel', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <AddSeatsModal
        isOpen
        event={SAMPLE_EVENT}
        error="Cannot add seats to started event."
        onConfirm={vi.fn()}
        onClose={onClose}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Cannot add seats to started event.')
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
