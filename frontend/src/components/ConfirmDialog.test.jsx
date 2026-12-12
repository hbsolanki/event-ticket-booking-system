import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfirmDialog from './ConfirmDialog.jsx'

describe('ConfirmDialog', () => {
  it('does not render when closed and triggers Confirm, Cancel, and Escape callbacks', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onCancel = vi.fn()

    const { container, rerender } = render(
      <ConfirmDialog
        isOpen={false}
        title="Delete event"
        message="Delete PyCon Summit?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    )
    expect(container).toBeEmptyDOMElement()

    rerender(
      <ConfirmDialog
        isOpen
        title="Delete event"
        message="Delete PyCon Summit?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('Delete PyCon Summit?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /confirm/i }))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onCancel).toHaveBeenCalledTimes(1)

    await user.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledTimes(2)
  })
})
