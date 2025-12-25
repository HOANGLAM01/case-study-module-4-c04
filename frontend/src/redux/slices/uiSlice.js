import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isLoading: false,
  notification: null,
  modal: {
    isOpen: false,
    type: null,
    data: null,
  },
}

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    showNotification: (state, action) => {
      state.notification = {
        type: action.payload.type, // 'success', 'error', 'warning', 'info'
        message: action.payload.message,
        id: Date.now(),
      }
    },
    hideNotification: (state) => {
      state.notification = null
    },
    openModal: (state, action) => {
      state.modal.isOpen = true
      state.modal.type = action.payload.type
      state.modal.data = action.payload.data
    },
    closeModal: (state) => {
      state.modal.isOpen = false
      state.modal.type = null
      state.modal.data = null
    },
  },
})

export const {
  setLoading,
  showNotification,
  hideNotification,
  openModal,
  closeModal,
} = uiSlice.actions

export default uiSlice.reducer
