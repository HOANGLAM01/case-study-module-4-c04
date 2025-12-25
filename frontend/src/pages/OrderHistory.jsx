import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Clock, CheckCircle, XCircle, Truck, ChevronRight, UtensilsCrossed, Loader2, AlertCircle, Star, MessageSquare, X } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { showNotification } from '../redux/slices/uiSlice'
import api from '../services/api'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function OrderHistory() {
  const dispatch = useDispatch()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reviewModal, setReviewModal] = useState(null) // { orderId, productId, productName }
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/orders', { params: { page: 0, size: 100 } })
      const pageData = unwrapData(response)
      const orderList = pageData?.content
      setOrders(Array.isArray(orderList) ? orderList : [])
    } catch (err) {
      console.error('Error loading orders:', err)
      setError('Không thể tải lịch sử đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenReviewModal = (orderId, productId, productName) => {
    setReviewModal({ orderId, productId, productName })
    setReviewRating(5)
    setReviewComment('')
  }

  const handleCloseReviewModal = () => {
    setReviewModal(null)
    setReviewRating(5)
    setReviewComment('')
  }

  const handleSubmitReview = async () => {
    if (!reviewModal) return

    try {
      setSubmittingReview(true)
      await api.post('/reviews', {
        productId: reviewModal.productId,
        orderId: reviewModal.orderId,
        rating: reviewRating,
        comment: reviewComment.trim() || null
      })

      dispatch(showNotification({
        type: 'success',
        message: 'Đánh giá thành công! Cảm ơn bạn đã đánh giá sản phẩm.'
      }))

      handleCloseReviewModal()
      loadOrders() // Reload to update review status
    } catch (err) {
      console.error('Error submitting review:', err)
      const errorMsg = err?.message || err?.error || 'Không thể gửi đánh giá. Vui lòng thử lại.'
      dispatch(showNotification({
        type: 'error',
        message: errorMsg
      }))
    } finally {
      setSubmittingReview(false)
    }
  }

  const getStatusConfig = (status) => {
    const configs = {
      PENDING: {
        label: 'Chờ Xác Nhận',
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        iconColor: 'text-yellow-600'
      },
      CONFIRMED: {
        label: 'Đã Xác Nhận',
        icon: CheckCircle,
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        iconColor: 'text-blue-600'
      },
      PREPARING: {
        label: 'Đang Chuẩn Bị',
        icon: Package,
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        iconColor: 'text-purple-600'
      },
      OUT_FOR_DELIVERY: {
        label: 'Đang Giao',
        icon: Truck,
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        iconColor: 'text-orange-600'
      },
      DELIVERING: {
        label: 'Đang Giao',
        icon: Truck,
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        iconColor: 'text-orange-600'
      },
      DELIVERED: {
        label: 'Đã Giao',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-800 border-green-200',
        iconColor: 'text-green-600'
      },
      CANCELLED: {
        label: 'Đã Hủy',
        icon: XCircle,
        color: 'bg-red-100 text-red-800 border-red-200',
        iconColor: 'text-red-600'
      }
    }
    return configs[status] || configs.PENDING
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải đơn hàng...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle size={64} className="mx-auto text-red-400 mb-4" />
          <p className="text-gray-600">{error}</p>
          <button
            onClick={loadOrders}
            className="mt-4 px-6 py-3 bg-primary text-white rounded-full font-bold hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Thử Lại
          </button>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
            <Package size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Chưa có đơn hàng nào</h2>
            <p className="text-gray-600 mb-8">Hãy đặt món ngon để bắt đầu!</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Khám Phá Thực Đơn
              <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Lịch Sử Đơn Hàng</h1>
          <p className="text-gray-600">Theo dõi tất cả đơn hàng của bạn</p>
        </div>

        {/* Orders List */}
        <div className="space-y-6">
          {orders.map((order) => {
            const statusConfig = getStatusConfig(order.status)
            const StatusIcon = statusConfig.icon
            const createdAt = order.createdAt ? new Date(order.createdAt) : null
            const displayDate = createdAt
              ? createdAt.toLocaleDateString('vi-VN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })
              : 'Không xác định'
            const orderCode = order.orderNumber || `Đơn hàng #${order.id}`
            const totalAmount = typeof order.totalAmount === 'number'
              ? order.totalAmount
              : Number(order.totalAmount)

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1"
              >
                {/* Order Header */}
                <div className="bg-gradient-to-r from-primary to-green-600 text-white p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-bold mb-1">{orderCode}</h3>
                      <p className="text-gray-100 flex items-center gap-2">
                        <Clock size={16} />
                        {displayDate}
                      </p>
                    </div>
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 ${statusConfig.color} font-bold`}>
                      <StatusIcon size={20} />
                      {statusConfig.label}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <h4 className="font-bold text-gray-800 mb-4 text-lg">Chi tiết đơn hàng</h4>
                  <div className="space-y-3 mb-6">
                    {order.items.map((item, index) => {
                      const product = item.product || {}
                      const unitPrice = typeof item.price === 'number' ? item.price : Number(item.price)
                      const lineTotal = Number.isNaN(unitPrice) ? 0 : unitPrice * item.quantity
                      const canReview = order.status === 'DELIVERED'

                      return (
                        <div key={item.id || index} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-green-100 rounded-lg flex items-center justify-center">
                              <UtensilsCrossed className="text-primary" size={24} />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-gray-800">{product.name || `Sản phẩm ${product.id || ''}`}</p>
                              <p className="text-sm text-gray-600">Số lượng: {item.quantity}</p>
                            </div>
                            {canReview && (
                              item.hasReviewed ? (
                                <div className="px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg font-semibold flex items-center gap-1">
                                  <CheckCircle size={14} />
                                  Đã đánh giá
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleOpenReviewModal(order.id, product.id, product.name)}
                                  className="px-3 py-1.5 text-sm bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-all font-semibold flex items-center gap-1"
                                >
                                  <Star size={14} />
                                  Đánh giá
                                </button>
                              )
                            )}
                          </div>
                          <p className="font-bold text-primary ml-4">{lineTotal.toLocaleString('vi-VN')}đ</p>
                        </div>
                      )
                    })}
                  </div>

                  {/* Order Footer */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-4 border-t-2 border-gray-200">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">Tổng cộng:</span>
                      <span className="text-3xl font-bold text-primary">{Number(totalAmount || 0).toLocaleString('vi-VN')}đ</span>
                    </div>
                    <div className="flex gap-3">
                      <Link
                        to={`/orders/${order.id}`}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                      >
                        Xem Chi Tiết
                        <ChevronRight size={18} />
                      </Link>
                      {order.status === 'DELIVERED' && (
                        <button className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all transform hover:scale-105">
                          Đặt Lại
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Continue Shopping */}
        <div className="text-center mt-12">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-primary hover:text-green-700 font-semibold text-lg"
          >
            ← Tiếp tục mua sắm
          </Link>
        </div>
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={handleCloseReviewModal}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <MessageSquare className="text-primary" size={24} />
                Đánh giá sản phẩm
              </h3>
              <button
                onClick={handleCloseReviewModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-gray-700 font-semibold mb-2">{reviewModal.productName}</p>
              <p className="text-sm text-gray-500">Hãy chia sẻ trải nghiệm của bạn về sản phẩm này</p>
            </div>

            {/* Star Rating */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Đánh giá của bạn</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="transition-all hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                    />
                  </button>
                ))}
                <span className="ml-2 text-gray-700 font-semibold">
                  {reviewRating === 1 && 'Rất tệ'}
                  {reviewRating === 2 && 'Tệ'}
                  {reviewRating === 3 && 'Bình thường'}
                  {reviewRating === 4 && 'Tốt'}
                  {reviewRating === 5 && 'Rất tốt'}
                </span>
              </div>
            </div>

            {/* Comment */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Nhận xét (không bắt buộc)</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows="4"
                placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleCloseReviewModal}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                disabled={submittingReview}
              >
                Hủy
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-primary to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submittingReview ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Đang gửi...
                  </>
                ) : (
                  'Gửi đánh giá'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

