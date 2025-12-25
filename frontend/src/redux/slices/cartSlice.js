import { createSlice } from '@reduxjs/toolkit'

// Load cart from localStorage and recalculate totals
const loadCartFromStorage = () => {
  const savedItems = JSON.parse(localStorage.getItem('cart')) || []
  const total = savedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const itemCount = savedItems.reduce((sum, item) => sum + item.quantity, 0)
  
  return {
    items: savedItems,
    total,
    itemCount,
  }
}

const initialState = loadCartFromStorage()

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      // Support both id and productId for compatibility
      const itemId = action.payload.productId || action.payload.id
      const existingItem = state.items.find((item) => 
        (item.productId || item.id) === itemId
      )

      if (existingItem) {
        existingItem.quantity += action.payload.quantity || 1
      } else {
        state.items.push({
          ...action.payload,
          productId: itemId,
          id: itemId,
          quantity: action.payload.quantity || 1,
        })
      }

      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      localStorage.setItem('cart', JSON.stringify(state.items))
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => 
        (item.productId || item.id) !== action.payload
      )
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      localStorage.setItem('cart', JSON.stringify(state.items))
    },
    updateCartItemQuantity: (state, action) => {
      const item = state.items.find((item) => 
        (item.productId || item.id) === action.payload.productId
      )
      if (item) {
        item.quantity = action.payload.quantity
        if (item.quantity <= 0) {
          state.items = state.items.filter((i) => 
            (i.productId || i.id) !== action.payload.productId
          )
        }
      }
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      localStorage.setItem('cart', JSON.stringify(state.items))
    },
    clearCart: (state) => {
      state.items = []
      state.total = 0
      state.itemCount = 0
      localStorage.removeItem('cart')
    },
  },
})

export const { addToCart, removeFromCart, updateCartItemQuantity, clearCart } = cartSlice.actions
export default cartSlice.reducer
