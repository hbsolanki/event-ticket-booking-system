import { beforeEach, describe, expect, it, vi } from 'vitest'
import client from './client.js'
import { changePassword, updateProfile } from './profileApi.js'

vi.mock('./client.js', () => ({
  default: {
    patch: vi.fn(),
    post: vi.fn(),
  },
}))

describe('profileApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('updateProfile patches /auth/me with { name }', async () => {
    const updated = { id: 2, email: 'user@example.com', name: 'New Name', role: 'user' }
    client.patch.mockResolvedValueOnce({ data: updated })

    const result = await updateProfile({ name: 'New Name' })

    expect(client.patch).toHaveBeenCalledWith('/auth/me', { name: 'New Name' })
    expect(result).toEqual(updated)
  })

  it('changePassword posts current_password and new_password to /auth/change-password', async () => {
    const payload = { current_password: 'OldPassword1!', new_password: 'NewPassword1!' }
    client.post.mockResolvedValueOnce({ data: { detail: 'Password updated.' } })

    const result = await changePassword(payload)

    expect(client.post).toHaveBeenCalledWith('/auth/change-password', payload)
    expect(result).toEqual({ detail: 'Password updated.' })
  })
})
