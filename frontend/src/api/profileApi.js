import client from './client.js'

export async function updateProfile({ name }) {
  const response = await client.patch('/auth/me', { name })
  return response.data
}

export async function changePassword({ current_password, new_password }) {
  const response = await client.post('/auth/change-password', {
    current_password,
    new_password,
  })
  return response.data
}
