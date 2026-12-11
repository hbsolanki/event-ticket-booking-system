import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventFilters from './EventFilters.jsx'

describe('EventFilters', () => {
  it('renders all filter inputs and applies only filled values', async () => {
    const onApply = vi.fn()
    const user = userEvent.setup()

    render(<EventFilters onApply={onApply} onReset={vi.fn()} />)

    expect(screen.getByRole('option', { name: /all/i })).toBeInTheDocument()
    for (const cat of ['Concert', 'Conference', 'Sports', 'Theatre']) {
      expect(screen.getByRole('option', { name: cat })).toBeInTheDocument()
    }

    await user.type(screen.getByLabelText(/event name/i), 'Jazz')
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert')
    await user.type(screen.getByLabelText(/min price/i), '500')
    await user.click(screen.getByRole('button', { name: /apply/i }))

    expect(onApply).toHaveBeenCalledWith({
      name: 'Jazz',
      category: 'concert',
      min_price: '500',
    })
  })

  it('validates min_price > max_price and date_from > date_to without calling onApply', async () => {
    const onApply = vi.fn()
    const user = userEvent.setup()

    render(<EventFilters onApply={onApply} onReset={vi.fn()} />)

    await user.type(screen.getByLabelText(/min price/i), '1000')
    await user.type(screen.getByLabelText(/max price/i), '500')
    await user.type(screen.getByLabelText(/date from/i), '2026-12-25')
    await user.type(screen.getByLabelText(/date to/i), '2026-12-20')
    await user.click(screen.getByRole('button', { name: /apply/i }))

    expect(screen.getByText(/min price cannot exceed max price/i)).toBeInTheDocument()
    expect(screen.getByText(/date from cannot be after date to/i)).toBeInTheDocument()
    expect(onApply).not.toHaveBeenCalled()
  })

  it('resets fields and calls onReset, and submits on Enter key', async () => {
    const onApply = vi.fn()
    const onReset = vi.fn()
    const user = userEvent.setup()

    render(<EventFilters onApply={onApply} onReset={onReset} />)

    const venueInput = screen.getByLabelText(/venue/i)
    await user.type(venueInput, 'Arena{Enter}')
    expect(onApply).toHaveBeenCalledWith({ venue: 'Arena' })

    await user.click(screen.getByRole('button', { name: /reset/i }))
    expect(venueInput).toHaveValue('')
    expect(onReset).toHaveBeenCalledTimes(1)
  })
})
