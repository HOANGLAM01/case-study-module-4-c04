import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
}

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setOrders: (state, action) => {
      state.orders = action.payload
      state.error = null
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload
    },
    updateOrderStatus: (state, action) => {
      const order = state.orders.find((o) => o.id === action.payload.id)
      if (order) {
        order.status = action.payload.status
      }
    },
    addOrder: (state, action) => {
      state.orders.unshift(action.payload)
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const {
  setLoading,
  setOrders,
  setCurrentOrder,
  updateOrderStatus,
  addOrder,
  setError,
} = orderSlice.actions

export default orderSlice.reducer
