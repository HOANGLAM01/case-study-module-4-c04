import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, Package, Clock, CheckCircle, XCircle, Truck, 
  Phone, MapPin, CreditCard, Tag, UtensilsCrossed, Loader2, AlertCircle 
} from 'lucide-react'
import api from '../services/api'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function OrderDetail() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadOrderDetail()
  }, [orderId])

  const loadOrderDetail = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get(`/orders/${orderId}`)
      const orderData = unwrapData(response)
      setOrder(orderData)
    } catch (err) {
      console.error('Error loading order detail:', err)
      setError('Không thể tải chi tiết đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const getStatusConfig = (status) => {
    const configs = {
      PENDING: { 
        label: 'Chờ xác nhận', 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        icon: Clock,
        step: 1
      },
      CONFIRMED: { 
        label: 'Đã xác nhận', 
        color: 'bg-blue-100 text-blue-800 border-blue-300',
        icon: CheckCircle,
        step: 2
      },
      PREPARING: { 
        label: 'Đang chuẩn bị', 
        color: 'bg-purple-100 text-purple-800 border-purple-300',
        icon: UtensilsCrossed,
        step: 3
      },
      OUT_FOR_DELIVERY: { 
        label: 'Đang giao hàng', 
        color: 'bg-indigo-100 text-indigo-800 border-indigo-300',
        icon: Truck,
        step: 4
      },
      DELIVERED: { 
        label: 'Đã giao', 
        color: 'bg-green-100 text-green-800 border-green-300',
        icon: CheckCircle,
        step: 5
      },
      CANCELLED: { 
        label: 'Đã hủy', 
        color: 'bg-red-100 text-red-800 border-red-300',
        icon: XCircle,
        step: 0
      }
    }
    return configs[status] || configs.PENDING
  }

  const getPaymentMethodLabel = (method) => {
    const methods = {
      COD: 'Thanh toán khi nhận hàng',
      VNPAY: 'VNPay',
      MOMO: 'MoMo E-Wallet'
    }
    return methods[method] || method
  }

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '0đ'
    const numeric = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(numeric)) return '0đ'
    return `${numeric.toLocaleString('vi-VN')}đ`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải chi tiết đơn hàng...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
            <AlertCircle size={80} className="text-red-500 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-gray-800 mb-4">Không tìm thấy đơn hàng</h1>
            <p className="text-gray-600 text-lg mb-8">{error || 'Đơn hàng không tồn tại hoặc đã bị xóa'}</p>
            <button
              onClick={() => navigate('/orders')}
              className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-all"
            >
              <ArrowLeft size={24} />
              Về Lịch Sử Đơn Hàng
            </button>
          </div>
        </div>
      </div>
    )
  }

  const statusConfig = getStatusConfig(order.status)
  const StatusIcon = statusConfig.icon
  const createdAt = order.createdAt ? new Date(order.createdAt) : null
  const displayDate = createdAt
    ? createdAt.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'N/A'

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/orders')}
          className="mb-6 inline-flex items-center gap-2 text-gray-600 hover:text-primary font-semibold transition-colors"
        >
          <ArrowLeft size={20} />
          Quay lại
        </button>

        {/* Order Header */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-primary to-green-600 text-white p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold mb-2">Đơn Hàng #{order.id}</h1>
                <p className="text-green-100 flex items-center gap-2">
                  <Clock size={18} />
                  {displayDate}
                </p>
              </div>
              <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 ${statusConfig.color} font-bold text-xl`}>
                <StatusIcon size={24} />
                {statusConfig.label}
              </div>
            </div>
          </div>

          {/* Order Progress */}
          {order.status !== 'CANCELLED' && (
            <div className="p-8 bg-gray-50 border-b">
              <div className="flex items-center justify-between relative">
                {/* Progress Line */}
                <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
                  <div 
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${(statusConfig.step / 5) * 100}%` }}
                  />
                </div>

                {/* Steps */}
                {['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((status, index) => {
                  const config = getStatusConfig(status)
                  const Icon = config.icon
                  const isActive = config.step <= statusConfig.step
                  
                  return (
                    <div key={status} className="flex flex-col items-center relative z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                        isActive 
                          ? 'bg-primary border-primary text-white' 
                          : 'bg-white border-gray-300 text-gray-400'
                      }`}>
                        <Icon size={20} />
                      </div>
                      <p className={`text-xs mt-2 text-center font-medium ${
                        isActive ? 'text-primary' : 'text-gray-400'
                      }`}>
                        {config.label}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Order Items */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <Package className="text-primary" size={28} />
                Sản Phẩm Đã Đặt
              </h2>
              <div className="space-y-4">
                {order.items && order.items.map((item, index) => {
                  const product = item.product || {}
                  const unitPrice = typeof item.price === 'number' ? item.price : Number(item.price)
                  const lineTotal = Number.isNaN(unitPrice) ? 0 : unitPrice * item.quantity

                  return (
                    <div key={item.id || index} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <UtensilsCrossed className="text-primary" size={32} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-lg mb-1">
                          {product.name || `Sản phẩm ${product.id || ''}`}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {formatCurrency(unitPrice)} × {item.quantity}
                        </p>
                        {item.customization && (
                          <p className="text-xs text-gray-500">
                            <span className="font-medium">Tùy chỉnh:</span> {item.customization}
                          </p>
                        )}
                        {item.toppingDetails && (
                          <p className="text-xs text-gray-500">
                            <span className="font-medium">Topping:</span> {item.toppingDetails}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-primary">{formatCurrency(lineTotal)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Shipping Info */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Truck className="text-primary" size={24} />
                Thông Tin Giao Hàng
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="text-gray-400 flex-shrink-0 mt-1" size={18} />
                  <div>
                    <p className="text-sm text-gray-600">Địa chỉ</p>
                    <p className="font-semibold text-gray-800">{order.shippingAddress || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="text-gray-400 flex-shrink-0 mt-1" size={18} />
                  <div>
                    <p className="text-sm text-gray-600">Số điện thoại</p>
                    <p className="font-semibold text-gray-800">{order.shippingPhone || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <CreditCard className="text-primary" size={24} />
                Thanh Toán
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Phương thức:</span>
                  <span className="font-semibold text-gray-800">
                    {order.payment ? getPaymentMethodLabel(order.payment.paymentMethod) : 'N/A'}
                  </span>
                </div>
                {/* Chỉ hiển thị trạng thái thanh toán nếu KHÔNG phải COD */}
                {order.payment?.paymentMethod !== 'COD' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trạng thái:</span>
                    <span className={`font-semibold ${
                      order.payment?.status === 'COMPLETED' ? 'text-green-600' : 
                      order.payment?.status === 'PENDING' ? 'text-yellow-600' : 
                      'text-red-600'
                    }`}>
                      {order.payment?.status === 'COMPLETED' ? 'Đã thanh toán' :
                       order.payment?.status === 'PENDING' ? 'Chưa thanh toán' :
                       'Thất bại'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Tag className="text-primary" size={24} />
                Tổng Cộng
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tạm tính:</span>
                  <span className="font-semibold">{formatCurrency(order.totalAmount - (order.shippingFee || 0) + (order.discountAmount || 0))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phí giao hàng:</span>
                  <span className="font-semibold">{formatCurrency(order.shippingFee || 0)}</span>
                </div>
                {order.discountAmount && order.discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Giảm giá:</span>
                    <span className="font-semibold">-{formatCurrency(order.discountAmount)}</span>
                  </div>
                )}
                <div className="pt-3 border-t-2 border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-800">Tổng cộng:</span>
                    <span className="text-2xl font-bold text-primary">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

