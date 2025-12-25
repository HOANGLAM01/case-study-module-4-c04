import { createSlice } from '@reduxjs/toolkit'
import storage from '../../utils/storage'

// Restore user from localStorage
const savedUser = storage.getItem('user')
let parsedUser = null
try {
  parsedUser = savedUser ? JSON.parse(savedUser) : null
} catch (e) {
  console.error('Error parsing saved user:', e)
}

const initialState = {
  user: parsedUser,
  token: storage.getToken(),
  isAuthenticated: !!storage.getToken(),
  loading: false,
  error: null,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    loginSuccess: (state, action) => {
      state.user = action.payload.user
      state.token = action.payload.token
      state.isAuthenticated = true
      state.error = null
      storage.setToken(action.payload.token)
      
      // Also store user info
      storage.setItem('user', JSON.stringify(action.payload.user))
      
      // Clear cart when logging in with different account
      const savedUserId = storage.getItem('cartUserId')
      const currentUserId = action.payload.user?.id
      if (savedUserId && savedUserId !== String(currentUserId)) {
        // Different user, clear cart
        localStorage.removeItem('cart')
      }
      // Save current user ID for cart
      if (currentUserId) {
        storage.setItem('cartUserId', String(currentUserId))
      }
    },
    loginFailure: (state, action) => {
      state.error = action.payload
      state.loading = false
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
      storage.removeToken()
      storage.removeItem('user')
      storage.removeItem('cartUserId')
      // Clear cart on logout
      localStorage.removeItem('cart')
    },
    setUser: (state, action) => {
      state.user = action.payload
      storage.setItem('user', JSON.stringify(action.payload))
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const { setLoading, loginSuccess, loginFailure, logout, setUser, setError } = authSlice.actions
export default authSlice.reducer
