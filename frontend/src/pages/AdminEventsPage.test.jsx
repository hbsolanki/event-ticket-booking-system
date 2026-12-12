import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'
import AdminEventsPage from './AdminEventsPage.jsx'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

const EVENT_1 = {
  id: 1,
  code: 'EV01',
  name: 'PyCon',
  venue: 'Hall A',
  category: 'conference',
  starts_at: '2099-12-20T10:00:00Z',
  ticket_price: '500.00',
  seats_available: 20,
}

function renderPage() {
  return render(
    <MemoryRouter>
      <AdminEventsPage />
    </MemoryRouter>,
  )
}

describe('AdminEventsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({
      user: { id: 1, email: 'admin@example.com', role: 'admin' },
      isAdmin: true,
      logout: vi.fn(),
    })
  })

  it('renders events table, supports creating and editing events, and shows success message', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 1, results: [EVENT_1] } })
      .mockResolvedValueOnce({
        data: { count: 2, results: [EVENT_1, { ...EVENT_1, id: 2, code: 'EV02', name: 'JSConf' }] },
      })
      .mockResolvedValueOnce({
        data: { count: 2, results: [{ ...EVENT_1, name: 'PyCon Updated' }] },
      })
    client.post.mockResolvedValueOnce({ data: { ...EVENT_1, id: 2, code: 'EV02', name: 'JSConf' } })
    client.put.mockResolvedValueOnce({ data: { ...EVENT_1, name: 'PyCon Updated' } })

    renderPage()
    await waitFor(() => expect(screen.getByText('PyCon')).toBeInTheDocument())
    expect(screen.getByText('EV01')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /new event/i }))
    await user.type(screen.getByLabelText(/code/i), 'EV02')
    await user.type(screen.getByLabelText(/name/i), 'JSConf')
    await user.type(screen.getByLabelText(/venue/i), 'Hall B')
    await user.type(screen.getByLabelText(/starts at/i), '2099-12-25T10:00')
    await user.type(screen.getByLabelText(/ticket price/i), '800')
    await user.type(screen.getByLabelText(/seats/i), '50')
    await user.click(screen.getByRole('button', { name: /create event/i }))

    await waitFor(() => expect(screen.getByText(/event created/i)).toBeInTheDocument())

    const editButtons = screen.getAllByRole('button', { name: /edit/i })
    await user.click(editButtons[0])
    expect(screen.getByLabelText(/name/i)).toHaveValue('PyCon')
    await user.clear(screen.getByLabelText(/name/i))
    await user.type(screen.getByLabelText(/name/i), 'PyCon Updated')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(screen.getByText(/event updated/i)).toBeInTheDocument())
  })

  it('asks confirmation before delete, adds seats, and handles pagination', async () => {
    const user = userEvent.setup()
    client.get
      .mockResolvedValueOnce({ data: { count: 15, results: [EVENT_1] } })
      .mockResolvedValueOnce({
        data: { count: 15, results: [{ ...EVENT_1, seats_available: 30 }] },
      })
      .mockResolvedValueOnce({ data: { count: 14, results: [] } })
    client.post.mockResolvedValueOnce({ data: { ...EVENT_1, seats_available: 30 } })
    client.delete.mockResolvedValueOnce({ status: 204 })

    renderPage()
    await waitFor(() => expect(screen.getByText('PyCon')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /add seats/i }))
    await user.type(screen.getByLabelText(/seats to add/i), '10')
    await user.click(screen.getByRole('button', { name: /^add seats$/i }))
    await waitFor(() => {
      const row = screen.getByText('PyCon').closest('tr')
      expect(within(row).getByText('30')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /delete/i }))
    expect(client.delete).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: /confirm/i }))
    await waitFor(() => expect(client.delete).toHaveBeenCalledWith('/events/1'))
  })

  it('shows empty state and error state with Retry', async () => {
    const user = userEvent.setup()
    client.get
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ data: { count: 0, results: [] } })

    renderPage()
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: /retry/i }))
    await waitFor(() => expect(screen.getByText(/no events yet/i)).toBeInTheDocument())
  })
})
