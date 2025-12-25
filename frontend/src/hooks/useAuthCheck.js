import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/slices/authSlice'
import api from '../services/api'

/**
 * Hook to verify token validity on app load
 * If token is invalid, automatically logout
 */
export function useAuthCheck() {
  const dispatch = useDispatch()
  const { token, isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    const verifyToken = async () => {
      if (!token || !isAuthenticated) {
        return
      }

      try {
        // Try to fetch user profile to verify token
        await api.get('/auth/me')
      } catch (error) {
        console.error('Token verification failed:', error)
        // Token is invalid or expired, logout
        dispatch(logout())
      }
    }

    verifyToken()
  }, []) // Only run once on mount

  return null
}

