import api from './api'

export const productService = {
  getCategories: async () => {
    const response = await api.get('/products/categories')
    return response
  },

  getProducts: async (categoryId = null, page = 0, size = 100) => {
    // If categoryId is provided, get products by category
    if (categoryId) {
      const response = await api.get(`/products/category/${categoryId}`, {
        params: { page, size }
      })
      return response
    }
    
    // Otherwise, get all products using filter endpoint
    const response = await api.get('/products/filter', {
      params: { page, size }
    })
    return response
  },

  getProductById: async (productId) => {
    const response = await api.get(`/products/${productId}`)
    return response.data
  },

  searchProducts: async (keyword, page = 0, size = 100) => {
    const response = await api.get('/products/search', {
      params: { keyword, page, size },
    })
    return response
  },

  getCombos: async (page = 0, size = 10) => {
    // Since there's no combos endpoint, return empty array
    return { data: [] }
  },

  getComboById: async (comboId) => {
    const response = await api.get(`/combos/${comboId}`)
    return response.data
  },

  // Admin endpoints
  createProduct: async (productData) => {
    const response = await api.post('/products', productData)
    return response.data
  },

  updateProduct: async (productId, productData) => {
    const response = await api.put(`/products/${productId}`, productData)
    return response.data
  },

  deleteProduct: async (productId) => {
    const response = await api.delete(`/products/${productId}`)
    return response.data
  },

  createCombo: async (comboData) => {
    const response = await api.post('/combos', comboData)
    return response.data
  },

  updateCombo: async (comboId, comboData) => {
    const response = await api.put(`/combos/${comboId}`, comboData)
    return response.data
  },

  deleteCombo: async (comboId) => {
    const response = await api.delete(`/combos/${comboId}`)
    return response.data
  },
}
