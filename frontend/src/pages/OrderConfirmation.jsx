import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle, Clock, Home, Loader2, AlertCircle, Truck } from 'lucide-react'
import api from '../services/api'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function OrderConfirmation() {
  const location = useLocation()
  const navigate = useNavigate()
  const locationState = location.state || {}
  const initialOrder = locationState.order ? unwrapData(locationState.order) : null
  const initialOrderId = locationState.orderId || initialOrder?.id

  const [order, setOrder] = useState(initialOrder)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true)
        if (!initialOrderId) {
          setError('Không tìm thấy thông tin đơn hàng')
          return
        }

        if (initialOrder && initialOrder.id === initialOrderId) {
          setOrder(initialOrder)
          return
        }

        const response = await api.get(`/orders/${initialOrderId}`)
        const orderData = unwrapData(response)

        if (!orderData) {
          setError('Không thể tải thông tin đơn hàng')
          return
        }

        setOrder(orderData)
      } catch (err) {
        console.error('Error loading order:', err)
        setError('Không thể tải thông tin đơn hàng')
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [initialOrderId, initialOrder])

  useEffect(() => {
    if (!loading && !order && !error) {
      navigate('/')
    }
  }, [loading, order, error, navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-16 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-gray-600">Đang tải thông tin đơn hàng...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 py-16 flex items-center">
        <div className="max-w-3xl mx-auto px-4 w-full">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
            <AlertCircle size={80} className="text-red-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Lỗi</h1>
            <p className="text-gray-600 text-lg mb-8">{error || 'Không thể tải đơn hàng'}</p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-3 rounded-full font-bold hover:shadow-lg transition-all"
            >
              <Home size={20} />
              Về Trang Chủ
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const getStatusLabel = (status) => {
    const labels = {
      PENDING: 'Chờ xác nhận',
      CONFIRMED: 'Đã xác nhận',
      PREPARING: 'Đang chuẩn bị',
      OUT_FOR_DELIVERY: 'Đang giao hàng',
      DELIVERED: 'Đã giao',
      CANCELLED: 'Đã hủy'
    }
    return labels[status] || status
  }

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '0đ'
    const numeric = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(numeric)) {
      return '0đ'
    }
    return `${numeric.toLocaleString('vi-VN')}đ`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 py-16 flex items-center">
      <div className="max-w-3xl mx-auto px-4 w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
          {/* Success Icon */}
          <div className="mb-8 flex justify-center">
            <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center animate-bounce-slow shadow-2xl">
              <CheckCircle size={80} className="text-white" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
            Đặt Hàng Thành Công! 🎉
          </h1>
          <p className="text-gray-600 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Cảm ơn bạn đã tin tưởng! Đơn hàng của bạn đang được chuẩn bị và sẽ được giao đến trong thời gian sớm nhất.
          </p>

          {/* Order Details */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 mb-10 shadow-inner">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-gray-600 text-sm mb-1">Mã Đơn Hàng</p>
                <p className="text-2xl font-bold text-primary">#{order.id}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm mb-1">Tổng Tiền</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(order.totalAmount)}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm mb-1">Trạng Thái</p>
                <p className="text-2xl font-bold text-primary">{getStatusLabel(order.status)}</p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          {order.items && order.items.length > 0 && (
            <div className="bg-gray-50 rounded-2xl p-8 mb-10 text-left">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Sản Phẩm Đã Đặt</h2>
              <div className="space-y-3">
                {order.items.map((item, index) => {
                  const product = item.product || {}
                  const unitPrice = typeof item.price === 'number' ? item.price : Number(item.price)
                  const lineTotal = Number.isNaN(unitPrice) ? 0 : unitPrice * item.quantity

                  return (
                    <div key={item.id || index} className="flex justify-between items-center py-3 border-b border-gray-200 last:border-0">
                      <div>
                        <p className="font-semibold text-gray-800">{product.name || `Sản phẩm ${product.id || ''}`}</p>
                        <p className="text-sm text-gray-600">Số lượng: {item.quantity}</p>
                        {item.customization && (
                          <p className="text-xs text-gray-500 mt-1">Tùy chỉnh: {item.customization}</p>
                        )}
                        {item.toppingDetails && (
                          <p className="text-xs text-gray-500">Topping: {item.toppingDetails}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Đơn giá: {formatCurrency(unitPrice)}</p>
                        <p className="font-bold text-primary">{formatCurrency(lineTotal)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Delivery Info */}
          <div className="bg-blue-50 rounded-2xl p-6 mb-10 text-left">
            <div className="flex items-start gap-3">
              <Truck className="text-blue-600 mt-1" size={24} />
              <div>
                <p className="font-bold text-gray-800 mb-2">Địa Chỉ Giao Hàng</p>
                <p className="text-gray-700">{order.shippingAddress}</p>
                {order.note && (
                  <p className="text-gray-600 text-sm mt-2">Ghi chú: {order.note}</p>
                )}
              </div>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <CheckCircle size={20} className="text-green-500" />
                <span className="text-sm text-gray-800">Đã nhận</span>
              </div>
              <Clock size={16} className={order.status !== 'PENDING' ? 'text-green-500' : 'text-yellow-500'} />
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-800">Chuẩn bị</span>
                <Clock size={16} className={['PREPARING', 'DELIVERING', 'DELIVERED'].includes(order.status) ? 'text-green-500' : 'text-gray-400'} />
              </div>
              <Clock size={16} className={['DELIVERING', 'DELIVERED'].includes(order.status) ? 'text-green-500' : 'text-gray-400'} />
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-800">Giao hàng</span>
                <CheckCircle size={20} className={order.status === 'DELIVERED' ? 'text-green-500' : 'text-gray-400'} />
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
            >
              <Home size={22} />
              Về Trang Chủ
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center justify-center gap-2 bg-white border-2 border-primary text-primary px-10 py-4 rounded-full font-bold text-lg hover:bg-primary hover:text-white transition-all"
            >
              Theo Dõi Đơn Hàng
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

