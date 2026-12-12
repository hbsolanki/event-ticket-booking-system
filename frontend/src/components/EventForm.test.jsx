import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventForm from './EventForm.jsx'

const EXISTING_EVENT = {
  id: 3,
  code: 'CONF03',
  name: 'React Conf',
  venue: 'Tech Hall',
  category: 'conference',
  starts_at: '2099-12-20T10:30:00Z',
  ticket_price: '1200.00',
  seats_available: 100,
}

describe('EventForm', () => {
  it('shows empty fields including seats in create mode and validates required, price, seats, and future date', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)

    expect(screen.getByLabelText(/seats/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /create event/i }))

    expect(screen.getByText(/code is required/i)).toBeInTheDocument()
    expect(screen.getByText(/name is required/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText(/code/i), 'EV1')
    await user.type(screen.getByLabelText(/name/i), 'Show')
    await user.type(screen.getByLabelText(/venue/i), 'Hall')
    await user.type(screen.getByLabelText(/starts at/i), '2020-01-01T10:00')
    await user.type(screen.getByLabelText(/ticket price/i), '-10')
    await user.type(screen.getByLabelText(/seats/i), '1.5')
    await user.click(screen.getByRole('button', { name: /create event/i }))

    expect(screen.getByText(/start time must be in the future/i)).toBeInTheDocument()
    expect(screen.getByText(/price cannot be negative/i)).toBeInTheDocument()
    expect(screen.getByText(/seats must be a whole number/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits ISO starts_at in create mode and hides seats in edit mode', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    const { rerender } = render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)

    await user.type(screen.getByLabelText(/code/i), 'EV1')
    await user.type(screen.getByLabelText(/name/i), 'Rock Night')
    await user.type(screen.getByLabelText(/venue/i), 'Arena')
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert')
    await user.type(screen.getByLabelText(/starts at/i), '2099-12-20T18:00')
    await user.type(screen.getByLabelText(/ticket price/i), '500')
    await user.type(screen.getByLabelText(/seats/i), '40')
    await user.click(screen.getByRole('button', { name: /create event/i }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'EV1',
        name: 'Rock Night',
        venue: 'Arena',
        category: 'concert',
        ticket_price: '500',
        seats_available: 40,
        starts_at: expect.stringMatching(/T.*Z$/),
      }),
    )

    onSubmit.mockClear()
    rerender(
      <EventForm initialEvent={EXISTING_EVENT} onSubmit={onSubmit} onCancel={vi.fn()} />,
    )

    expect(screen.getByLabelText(/code/i)).toHaveValue('CONF03')
    expect(screen.getByLabelText(/name/i)).toHaveValue('React Conf')
    expect(screen.queryByLabelText(/seats/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /save changes/i }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'CONF03',
        name: 'React Conf',
      }),
    )
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('seats_available')
  })

  it('shows server field errors and disables submit while submitting', () => {
    render(
      <EventForm
        submitting
        serverErrors={{ code: ['Event with this code already exists.'] }}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    )

    expect(screen.getByText('Event with this code already exists.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /saving|create event/i })).toBeDisabled()
  })
})
