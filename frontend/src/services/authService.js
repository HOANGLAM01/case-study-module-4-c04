import api from './api'

export const authService = {
  register: async (email, password, fullName, phone, address) => {
    const response = await api.post('/auth/register', {
      email,
      password,
      fullName,
      phone,
      address,
    })
    return response.data
  },

  login: async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    })
    return response.data
  },

  getProfile: async (userId) => {
    const response = await api.get(`/users/profile/${userId}`)
    return response.data
  },

  updateProfile: async (userId, profileData) => {
    const response = await api.put(`/users/profile/${userId}`, profileData)
    return response.data
  },

  getAllUsers: async (page = 0, size = 10) => {
    const response = await api.get('/users', {
      params: { page, size },
    })
    return response.data
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/users/${userId}`)
    return response.data
  },
}
