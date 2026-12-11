import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from './ErrorBoundary.jsx'

function ThrowingChild() {
  throw new Error('Boom during render')
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders friendly fallback with Reload page button and logs error when child throws', async () => {
    const user = userEvent.setup()
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const reloadMock = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload: reloadMock })

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
    const reloadBtn = screen.getByRole('button', { name: /reload page/i })
    expect(reloadBtn).toBeInTheDocument()
    expect(consoleSpy).toHaveBeenCalled()

    await user.click(reloadBtn)
    expect(reloadMock).toHaveBeenCalledTimes(1)
  })
})
