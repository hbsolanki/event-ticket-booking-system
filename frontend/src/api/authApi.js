import client from './client.js'

export async function loginRequest(email, password) {
  const response = await client.post('/auth/login', { email, password })
  return response.data
}

export async function registerRequest(email, password, name) {
  const response = await client.post('/auth/register', { email, password, name })
  return response.data
}

export async function fetchMeRequest() {
  const response = await client.get('/auth/me')
  return response.data
}
