// Storage utility to separate admin and user sessions
// Admin uses localStorage, User uses sessionStorage

export const storage = {
  // Check if current route is admin
  isAdminRoute: () => {
    return window.location.pathname.startsWith('/admin')
  },

  // Get storage based on route
  getStorage: function() {
    return this.isAdminRoute() ? localStorage : sessionStorage
  },

  // Set item
  setItem: function(key, value) {
    this.getStorage().setItem(key, value)
  },

  // Get item
  getItem: function(key) {
    // Try both storages to maintain compatibility
    return this.getStorage().getItem(key) || 
           localStorage.getItem(key) || 
           sessionStorage.getItem(key)
  },

  // Remove item
  removeItem: function(key) {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },

  // Clear all
  clear: function() {
    if (this.isAdminRoute()) {
      localStorage.clear()
    } else {
      sessionStorage.clear()
    }
  },

  // Get token based on current context
  getToken: function() {
    // Try current storage first
    const token = this.getStorage().getItem('token')
    if (token) return token
    
    // Fallback to check both storages for compatibility
    return localStorage.getItem('token') || sessionStorage.getItem('token')
  },

  // Set token based on current context
  setToken: function(token) {
    if (this.isAdminRoute()) {
      localStorage.setItem('token', token)
      localStorage.setItem('isAdmin', 'true')
    } else {
      sessionStorage.setItem('token', token)
      sessionStorage.setItem('isUser', 'true')
    }
  },

  // Remove token from both
  removeToken: function() {
    localStorage.removeItem('token')
    localStorage.removeItem('isAdmin')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('isUser')
  }
}

export default storage

