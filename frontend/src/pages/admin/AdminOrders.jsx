import { useState, useEffect } from 'react'
import { CheckCircle, Clock, Truck, Search, XCircle, Loader2, AlertCircle, Eye, Calendar, ChevronRight } from 'lucide-react'
import api from '../../services/api'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('all') // all, today, week, month
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load orders from admin endpoint
      const response = await api.get('/orders/admin/all', {
        params: { page: 0, size: 100 }
      })
      
      const pageData = unwrapData(response)
      const orderList = pageData?.content || pageData || []
      setOrders(Array.isArray(orderList) ? orderList : [])
    } catch (err) {
      console.error('Error loading orders:', err)
      setError('Không thể tải danh sách đơn hàng. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId)
      
      await api.put(`/orders/${orderId}/status`, null, {
        params: { status: newStatus }
      })
      
      // Update local state
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ))
      
      alert('Cập nhật trạng thái thành công!')
    } catch (err) {
      console.error('Error updating order status:', err)
      alert('Không thể cập nhật trạng thái. Vui lòng thử lại.')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock, label: 'Chờ xác nhận' },
      CONFIRMED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle, label: 'Đã xác nhận' },
      PREPARING: { bg: 'bg-purple-100', text: 'text-purple-800', icon: CheckCircle, label: 'Đang chuẩn bị' },
      OUT_FOR_DELIVERY: { bg: 'bg-orange-100', text: 'text-orange-800', icon: Truck, label: 'Đang giao' },
      DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Đã giao' },
      CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle, label: 'Đã hủy' },
    }
    return colors[status] || colors.PENDING
  }

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '0đ'
    const numeric = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(numeric)) return '0đ'
    return `${numeric.toLocaleString('vi-VN')}đ`
  }

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      PENDING: 'CONFIRMED',
      CONFIRMED: 'PREPARING',
      PREPARING: 'OUT_FOR_DELIVERY',
      OUT_FOR_DELIVERY: 'DELIVERED',
      DELIVERED: null,
      CANCELLED: null
    }
    return statusFlow[currentStatus]
  }

  const filterOrdersByDate = (orders, filter) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    return orders.filter(order => {
      if (!order.createdAt) return true
      const orderDate = new Date(order.createdAt)
      
      switch (filter) {
        case 'today':
          return orderDate >= today
        case 'week': {
          const weekAgo = new Date(today)
          weekAgo.setDate(weekAgo.getDate() - 7)
          return orderDate >= weekAgo
        }
        case 'month': {
          const monthAgo = new Date(today)
          monthAgo.setMonth(monthAgo.getMonth() - 1)
          return orderDate >= monthAgo
        }
        default:
          return true
      }
    })
  }

  const filteredOrders = orders.filter(order => {
    const searchLower = search.toLowerCase()
    const userName = order.user?.fullName || order.user?.email || ''
    const matchesSearch = (
      order.id?.toString().includes(search) ||
      order.shippingAddress?.toLowerCase().includes(searchLower) ||
      userName.toLowerCase().includes(searchLower)
    )
    
    return matchesSearch
  })

  const dateFilteredOrders = filterOrdersByDate(filteredOrders, dateFilter)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải đơn hàng...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <AlertCircle className="text-red-500 mx-auto mb-4" size={48} />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Lỗi</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadOrders}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
          >
            Thử Lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Quản Lý Đơn Hàng</h1>
          <p className="text-gray-600">
            Tổng số đơn hàng: <span className="font-bold text-primary">{orders.length}</span>
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg mb-8 p-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-5 top-4 text-gray-400" size={24} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm đơn hàng theo mã, địa chỉ, khách hàng..."
              className="w-full pl-14 pr-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-lg transition-all"
            />
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-3">
            <Calendar className="text-gray-600" size={24} />
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setDateFilter('all')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  dateFilter === 'all'
                    ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setDateFilter('today')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  dateFilter === 'today'
                    ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Hôm nay
              </button>
              <button
                onClick={() => setDateFilter('week')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  dateFilter === 'week'
                    ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tuần này
              </button>
              <button
                onClick={() => setDateFilter('month')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  dateFilter === 'month'
                    ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tháng này
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        {dateFilteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Truck className="text-gray-300 mx-auto mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">
              {search ? 'Không tìm thấy đơn hàng' : 'Chưa có đơn hàng'}
            </h3>
            <p className="text-gray-500">
              {search ? 'Thử tìm kiếm với từ khóa khác' : 'Đơn hàng sẽ xuất hiện ở đây'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gradient-to-r from-gray-100 to-gray-50">
                  <tr>
                    <th className="px-3 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[8%]">Mã Đơn</th>
                    <th className="px-3 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[16%]">Khách Hàng</th>
                    <th className="px-3 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[20%]">Địa Chỉ</th>
                    <th className="px-3 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[10%]">Ngày</th>
                    <th className="px-3 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[10%]">Tổng Tiền</th>
                    <th className="px-3 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[14%]">Trạng Thái</th>
                    <th className="px-3 py-4 text-center text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap w-[22%]">Hành Động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {dateFilteredOrders.map((order) => {
                  const statusInfo = getStatusColor(order.status)
                  const StatusIcon = statusInfo.icon
                  const user = order.user || {}
                  const createdAt = order.createdAt ? new Date(order.createdAt) : null
                  const displayDate = createdAt
                    ? createdAt.toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })
                    : 'N/A'
                  
                  const nextStatus = getNextStatus(order.status)
                  
                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-xs">#{order.id}</span>
                          </div>
                          <span className="font-semibold text-gray-800 text-sm whitespace-nowrap">ORD-{order.id}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div>
                          <p className="font-semibold text-gray-800 text-sm truncate max-w-[160px]">{user.fullName || 'N/A'}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[160px]">{user.email || ''}</p>
                          <p className="text-xs text-gray-500">{user.phone || order.shippingPhone || ''}</p>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-gray-700">
                        <div className="truncate max-w-[200px] text-sm" title={order.shippingAddress}>
                          {order.shippingAddress || 'N/A'}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-gray-600 whitespace-nowrap text-sm">
                        {displayDate}
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-bold text-primary text-base whitespace-nowrap">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${statusInfo.bg} ${statusInfo.text}`}>
                          <StatusIcon size={14} />
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-center gap-2">
                          {updatingOrderId === order.id ? (
                            <Loader2 className="animate-spin text-primary" size={20} />
                          ) : (
                            <>
                              {nextStatus ? (
                                <button
                                  onClick={() => handleStatusChange(order.id, nextStatus)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-primary to-green-600 text-white rounded-lg hover:shadow-lg transition-all font-semibold text-xs whitespace-nowrap"
                                  title={`Chuyển sang ${getStatusColor(nextStatus).label}`}
                                >
                                  {getStatusColor(nextStatus).label}
                                  <ChevronRight size={14} />
                                </button>
                              ) : (
                                <div className="px-3 py-1.5 bg-gray-200 text-gray-500 rounded-lg font-semibold text-xs whitespace-nowrap">
                                  Hoàn tất
                                </div>
                              )}
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="p-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex-shrink-0"
                                title="Xem chi tiết"
                              >
                                <Eye size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {/* Order Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedOrder(null)}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="sticky top-0 bg-gradient-to-r from-primary to-green-600 text-white p-6 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-bold">Chi Tiết Đơn Hàng #{selectedOrder.id}</h2>
                    <p className="text-green-100 mt-1">
                      {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString('vi-VN') : 'N/A'}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-lg transition-all"
                  >
                    <XCircle size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Customer Info */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    Thông Tin Khách Hàng
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Họ và tên</p>
                      <p className="font-semibold text-gray-800">{selectedOrder.user?.fullName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Email</p>
                      <p className="font-semibold text-gray-800">{selectedOrder.user?.email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Số điện thoại</p>
                      <p className="font-semibold text-gray-800">{selectedOrder.shippingPhone || selectedOrder.user?.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Địa chỉ giao hàng</p>
                      <p className="font-semibold text-gray-800">{selectedOrder.shippingAddress || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    Sản Phẩm ({selectedOrder.items?.length || 0})
                  </h3>
                  <div className="space-y-3">
                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map((item, index) => {
                        const product = item.product || {}
                        const unitPrice = typeof item.price === 'number' ? item.price : Number(item.price)
                        const lineTotal = Number.isNaN(unitPrice) ? 0 : unitPrice * item.quantity
                        
                        return (
                          <div key={item.id || index} className="flex justify-between items-start p-4 bg-white rounded-lg border border-gray-200">
                            <div className="flex-1">
                              <p className="font-bold text-gray-800 text-lg">{product.name || `Sản phẩm ${product.id || ''}`}</p>
                              <p className="text-sm text-gray-600 mt-1">Số lượng: <span className="font-semibold">{item.quantity}</span></p>
                              <p className="text-sm text-gray-600">Đơn giá: <span className="font-semibold">{formatCurrency(unitPrice)}</span></p>
                              {item.customization && (
                                <p className="text-xs text-gray-500 mt-2">Tùy chỉnh: {item.customization}</p>
                              )}
                              {item.toppingDetails && (
                                <p className="text-xs text-gray-500">Topping: {item.toppingDetails}</p>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <p className="font-bold text-primary text-xl">{formatCurrency(lineTotal)}</p>
                            </div>
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-gray-500 text-center py-4">Không có sản phẩm</p>
                    )}
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 border-gray-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Tổng Kết Thanh Toán</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-gray-700">
                      <span>Tạm tính:</span>
                      <span className="font-semibold">
                        {formatCurrency(
                          selectedOrder.items?.reduce((sum, item) => {
                            const price = typeof item.price === 'number' ? item.price : Number(item.price)
                            return sum + (Number.isNaN(price) ? 0 : price * item.quantity)
                          }, 0) || 0
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span>Phí giao hàng:</span>
                      <span className="font-semibold">{formatCurrency(selectedOrder.shippingFee || 0)}</span>
                    </div>
                    {selectedOrder.discountAmount && selectedOrder.discountAmount > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span>Giảm giá {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}:</span>
                        <span className="font-semibold">-{formatCurrency(selectedOrder.discountAmount)}</span>
                      </div>
                    )}
                    <div className="border-t-2 border-gray-300 pt-3 mt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xl font-bold text-gray-800">Tổng cộng:</span>
                        <span className="text-3xl font-bold text-primary">{formatCurrency(selectedOrder.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Close Button */}
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="px-6 py-3 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
