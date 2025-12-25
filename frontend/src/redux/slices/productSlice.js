import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  products: [],
  categories: [],
  combos: [],
  selectedProduct: null,
  loading: false,
  error: null,
  filters: {
    categoryId: null,
    searchKeyword: '',
    page: 0,
    size: 10,
  },
}

export const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setProducts: (state, action) => {
      state.products = Array.isArray(action.payload) ? action.payload : []
      state.error = null
    },
    setCategories: (state, action) => {
      state.categories = action.payload
    },
    setCombos: (state, action) => {
      state.combos = action.payload
    },
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload
    },
    setSearchFilter: (state, action) => {
      state.filters.searchKeyword = action.payload
      state.filters.page = 0
    },
    setCategoryFilter: (state, action) => {
      state.filters.categoryId = action.payload
      state.filters.page = 0
    },
    setPage: (state, action) => {
      state.filters.page = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const {
  setLoading,
  setProducts,
  setCategories,
  setCombos,
  setSelectedProduct,
  setSearchFilter,
  setCategoryFilter,
  setPage,
  setError,
} = productSlice.actions

export default productSlice.reducer
