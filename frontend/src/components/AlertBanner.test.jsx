import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AlertBanner from './AlertBanner.jsx'

describe('AlertBanner', () => {
  it('renders nothing when message is empty', () => {
    const { container } = render(<AlertBanner message="" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('calls onDismiss when Dismiss button is clicked', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    render(<AlertBanner variant="success" message="Saved!" onDismiss={onDismiss} />)

    await user.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
