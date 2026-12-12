import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Pagination from './Pagination.jsx'

describe('Pagination', () => {
  it('renders nothing when totalPages is 1 or less', () => {
    const { container } = render(
      <Pagination page={1} totalCount={5} pageSize={9} onPageChange={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('disables Previous on page 1 and calls onPageChange on Next', async () => {
    const onPageChange = vi.fn()
    const user = userEvent.setup()

    render(<Pagination page={1} totalCount={20} pageSize={9} onPageChange={onPageChange} />)

    expect(screen.getByText(/page 1 of 3/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /next/i }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('disables Next on the last page and calls onPageChange on Previous', async () => {
    const onPageChange = vi.fn()
    const user = userEvent.setup()

    render(<Pagination page={3} totalCount={20} pageSize={9} onPageChange={onPageChange} />)

    expect(screen.getByText(/page 3 of 3/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /previous/i }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})
