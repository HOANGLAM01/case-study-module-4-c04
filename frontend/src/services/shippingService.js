import api from './api'

const shippingService = {
  // Lấy vị trí nhà hàng (41A Phú Diễn)
  getRestaurantLocation: async () => {
    try {
      const response = await api.get('/shipping/restaurant-location')
      return response.data
    } catch (error) {
      console.error('Error getting restaurant location:', error)
      throw error
    }
  },

  // Tính khoảng cách và phí ship từ nhà hàng đến khách hàng
  calculateShippingFee: async (customerLat, customerLng) => {
    try {
      const response = await api.get('/shipping/calculate-from-restaurant', {
        params: {
          lat: customerLat,
          lng: customerLng
        }
      })
      return response.data
    } catch (error) {
      console.error('Error calculating shipping fee:', error)
      throw error
    }
  },

  // Tính khoảng cách giữa 2 điểm bất kỳ
  calculateDistance: async (latFrom, lngFrom, latTo, lngTo) => {
    try {
      const response = await api.post('/shipping/calculate-distance', {
        latFrom,
        lngFrom,
        latTo,
        lngTo
      })
      return response.data
    } catch (error) {
      console.error('Error calculating distance:', error)
      throw error
    }
  }
}

export default shippingService

