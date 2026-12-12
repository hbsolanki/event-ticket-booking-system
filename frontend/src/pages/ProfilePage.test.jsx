import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'
import ProfilePage from './ProfilePage.jsx'

vi.mock('../api/client.js', () => ({
  default: {
    patch: vi.fn(),
    post: vi.fn(),
  },
}))

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>,
  )
}

describe('ProfilePage', () => {
  const mockUpdateUser = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({
      user: { id: 2, email: 'user@example.com', name: 'Demo User', role: 'user' },
      isAdmin: false,
      logout: vi.fn(),
      updateUser: mockUpdateUser,
    })
  })

  it('shows read-only email and role, prefills name, validates, updates context, and handles 400', async () => {
    const user = userEvent.setup()
    client.patch
      .mockResolvedValueOnce({
        data: { id: 2, email: 'user@example.com', name: 'Trimmed Name', role: 'user' },
      })
      .mockRejectedValueOnce({
        response: { status: 400, data: { name: ['This field may not be blank.'] } },
      })

    renderPage()

    expect(screen.getByText('user@example.com')).toBeInTheDocument()
    expect(screen.getByText('user')).toBeInTheDocument()
    const nameInput = screen.getByLabelText(/name/i)
    expect(nameInput).toHaveValue('Demo User')

    await user.clear(nameInput)
    await user.type(nameInput, '   ')
    await user.click(screen.getByRole('button', { name: /save profile/i }))
    expect(screen.getByText(/name is required/i)).toBeInTheDocument()
    expect(client.patch).not.toHaveBeenCalled()

    await user.clear(nameInput)
    await user.type(nameInput, '  Trimmed Name  ')
    await user.click(screen.getByRole('button', { name: /save profile/i }))

    expect(client.patch).toHaveBeenCalledWith('/auth/me', { name: 'Trimmed Name' })
    await waitFor(() =>
      expect(screen.getByText(/profile updated/i)).toBeInTheDocument(),
    )
    expect(mockUpdateUser).toHaveBeenCalledWith({
      id: 2,
      email: 'user@example.com',
      name: 'Trimmed Name',
      role: 'user',
    })

    await user.click(screen.getByRole('button', { name: /save profile/i }))
    await waitFor(() =>
      expect(screen.getByText('This field may not be blank.')).toBeInTheDocument(),
    )
  })

  it('validates change-password fields, submits, clears fields on success, and displays 400 errors', async () => {
    const user = userEvent.setup()
    client.post
      .mockResolvedValueOnce({ data: { detail: 'Password updated.' } })
      .mockRejectedValueOnce({
        response: { status: 400, data: { current_password: ['Current password is incorrect.'] } },
      })
      .mockRejectedValueOnce({
        response: {
          status: 400,
          data: { new_password: ['New password must be different from the current password.'] },
        },
      })

    renderPage()

    const currentInput = screen.getByLabelText(/current password/i)
    const newInput = screen.getByLabelText(/^new password$/i)
    const confirmInput = screen.getByLabelText(/confirm new password/i)
    const changeBtn = screen.getByRole('button', { name: /change password/i })

    await user.type(currentInput, 'OldPass1!')
    await user.type(newInput, 'short')
    await user.type(confirmInput, 'short')
    await user.click(changeBtn)
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument()

    await user.clear(newInput)
    await user.clear(confirmInput)
    await user.type(newInput, 'NewPassword1!')
    await user.type(confirmInput, 'Mismatch1!')
    await user.click(changeBtn)
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    expect(client.post).not.toHaveBeenCalled()

    await user.clear(confirmInput)
    await user.type(confirmInput, 'NewPassword1!')
    await user.click(changeBtn)

    await waitFor(() => expect(screen.getByText(/password updated/i)).toBeInTheDocument())
    expect(currentInput).toHaveValue('')
    expect(newInput).toHaveValue('')
    expect(confirmInput).toHaveValue('')

    await user.type(currentInput, 'WrongPass!')
    await user.type(newInput, 'AnotherPass1!')
    await user.type(confirmInput, 'AnotherPass1!')
    await user.click(changeBtn)
    await waitFor(() =>
      expect(screen.getByText('Current password is incorrect.')).toBeInTheDocument(),
    )

    await user.click(changeBtn)
    await waitFor(() =>
      expect(
        screen.getByText('New password must be different from the current password.'),
      ).toBeInTheDocument(),
    )
  })

  it('disables submit buttons while submitting', async () => {
    const user = userEvent.setup()
    let resolvePatch
    client.patch.mockImplementationOnce(
      () => new Promise((resolve) => { resolvePatch = resolve }),
    )

    renderPage()
    await user.click(screen.getByRole('button', { name: /save profile/i }))
    expect(screen.getByRole('button', { name: /saving|save profile/i })).toBeDisabled()

    resolvePatch({ data: { id: 2, email: 'user@example.com', name: 'Demo User', role: 'user' } })
    await waitFor(() => expect(screen.getByText(/profile updated/i)).toBeInTheDocument())
  })
})
