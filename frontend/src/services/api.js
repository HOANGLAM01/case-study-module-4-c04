import axios from 'axios'
import storage from '../utils/storage'

const API_BASE_URL = '/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = storage.getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      storage.removeToken()
      // Redirect based on current route
      if (storage.isAdminRoute()) {
        window.location.href = '/admin/login'
      } else {
        window.location.href = '/login'
      }
    } else if (error.response?.status === 403) {
      console.error('403 Forbidden - User does not have permission')
      console.error('Request URL:', error.config?.url)
      console.error('Token exists:', !!storage.getToken())
    }
    return Promise.reject(error.response?.data || error.message)
  },
)

export default api
