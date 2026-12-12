import axios from 'axios'
import { API_ENDPOINTS } from '../constants.js'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from './tokenStorage.js'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const AUTH_SKIP_RETRY_PATHS = [API_ENDPOINTS.LOGIN, API_ENDPOINTS.REFRESH]

const client = axios.create({
  baseURL: BASE_URL,
})

let refreshPromise = null

/** Exchange the stored refresh token for a new access token (single-flight). */
function requestNewAccessToken() {
  if (!refreshPromise) {
    const refresh = getRefreshToken()
    if (!refresh) {
      return Promise.reject(new Error('No refresh token available'))
    }
    refreshPromise = client
      .post(API_ENDPOINTS.REFRESH, { refresh })
      .then((res) => {
        const nextAccess = res.data.access
        setAccessToken(nextAccess)
        return nextAccess
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

client.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const url = originalRequest?.url || ''

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      AUTH_SKIP_RETRY_PATHS.some((path) => url.endsWith(path))
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const nextAccess = await requestNewAccessToken()
      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.Authorization = `Bearer ${nextAccess}`
      return client(originalRequest)
    } catch (refreshError) {
      clearTokens()
      return Promise.reject(refreshError)
    }
  },
)

export default client
