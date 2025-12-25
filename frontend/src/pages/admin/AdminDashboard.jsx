import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, Clock as ClockIcon, DollarSign, TrendingUp, Clock, Loader2, AlertCircle, FolderOpen, Tag, FileText } from 'lucide-react'
import api from '../../services/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load data from APIs with sorting
      const [ordersRes, statsRes, categoriesRes] = await Promise.all([
        api.get('/orders/admin/all', { params: { page: 0, size: 100, sort: 'createdAt,desc' } }),
        api.get('/admin/dashboard/stats'),
        api.get('/products/categories')
      ])
      
      console.log('Orders Response:', ordersRes)
      console.log('Stats Response:', statsRes)
      console.log('Categories Response:', categoriesRes)
      
      // Extract data from API response structure
      const ordersData = ordersRes?.data
      const orders = ordersData?.content || []
      const dashboardStats = statsRes?.data || {}
      const categories = categoriesRes?.data || []
      
      console.log('Extracted Orders:', orders)
      console.log('Extracted Stats:', dashboardStats)
      console.log('Extracted Categories:', categories)
      
      // Calculate statistics
      const deliveredOrdersList = orders.filter(o => o.status === 'DELIVERED')
      const totalRevenue = deliveredOrdersList.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
      const totalOrders = dashboardStats.totalOrders || 0
      const totalProducts = dashboardStats.totalProducts || 0
      const deliveredOrders = deliveredOrdersList.length
      const pendingOrders = orders.filter(o => o.status === 'PENDING').length
      
      // Calculate revenue change percentage (comparing delivered vs total)
      const revenueChange = totalOrders > 0 
        ? `+${Math.round((deliveredOrders / totalOrders) * 100)}%` 
        : '+0%'
      
      setStats([
        { 
          id: 1, 
          title: 'Tổng Doanh Thu', 
          value: `${totalRevenue.toLocaleString()}đ`, 
          change: revenueChange, 
          icon: DollarSign,
          color: 'bg-green-500'
        },
        { 
          id: 2, 
          title: 'Đơn Hàng', 
          value: totalOrders.toString(), 
          change: `+${deliveredOrders}`, 
          icon: ShoppingBag,
          color: 'bg-blue-500'
        },
        { 
          id: 3, 
          title: 'Sản Phẩm', 
          value: totalProducts.toString(), 
          change: `+${categories.length}`, 
          icon: Package,
          color: 'bg-purple-500'
        },
        { 
          id: 4, 
          title: 'Đơn Chờ', 
          value: pendingOrders.toString(), 
          change: `+${pendingOrders}`, 
          icon: ClockIcon,
          color: 'bg-orange-500'
        },
      ])
      
      // Get recent orders (latest 5) - already sorted from backend
      setRecentOrders(orders.slice(0, 5))
      
      console.log('Stats:', {
        totalRevenue,
        totalOrders,
        deliveredOrders,
        pendingOrders,
        productsCount: totalProducts,
        categoriesCount: categories.length
      })
      console.log('Recent Orders:', orders.slice(0, 5))
      
    } catch (err) {
      console.error('Error loading dashboard data:', err)
      setError('Không thể tải dữ liệu dashboard. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-blue-100 text-blue-800',
      PREPARING: 'bg-purple-100 text-purple-800',
      OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    }
    return colors[status] || colors.PENDING
  }

  const getStatusLabel = (status) => {
    const labels = {
      PENDING: 'Chờ xác nhận',
      CONFIRMED: 'Đã xác nhận',
      PREPARING: 'Đang chuẩn bị',
      OUT_FOR_DELIVERY: 'Đang giao',
      DELIVERED: 'Đã giao',
      CANCELLED: 'Đã hủy',
    }
    return labels[status] || status
  }

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Vừa xong'
    
    const now = new Date()
    const date = new Date(dateString)
    const diffInMinutes = Math.floor((now - date) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Vừa xong'
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} giờ trước`
    return `${Math.floor(diffInMinutes / 1440)} ngày trước`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải dashboard...</p>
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
            onClick={loadDashboardData}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
          >
            Thử Lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <div className="bg-gradient-to-r from-primary via-green-600 to-emerald-700 rounded-3xl p-8 shadow-2xl text-white">
            <h1 className="text-4xl lg:text-5xl font-bold mb-3">Dashboard Quản Trị</h1>
            <p className="text-xl text-gray-100">Tổng quan hệ thống và hoạt động kinh doanh</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.id} className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} w-14 h-14 rounded-xl flex items-center justify-center`}>
                    <Icon className="text-white" size={28} />
                  </div>
                  <div className="flex items-center gap-1 text-green-600 font-semibold">
                    <TrendingUp size={16} />
                    <span className="text-sm">{stat.change}</span>
                  </div>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Orders */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Đơn Hàng Gần Đây</h2>
              <Link to="/admin/orders" className="text-primary font-semibold hover:underline">
                Xem tất cả →
              </Link>
            </div>
            
            {recentOrders.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="text-gray-300 mx-auto mb-4" size={48} />
                <p className="text-gray-500">Chưa có đơn hàng nào</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Mã Đơn</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Địa Chỉ</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Tổng Tiền</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Trạng Thái</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Thời Gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4 font-semibold text-gray-800">#{order.id}</td>
                        <td className="py-4 px-4 text-gray-600 max-w-xs truncate">{order.shippingAddress || 'N/A'}</td>
                        <td className="py-4 px-4 font-bold text-primary">{order.totalAmount?.toLocaleString()}đ</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-500 text-sm flex items-center gap-1">
                          <Clock size={14} />
                          {getTimeAgo(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Thao Tác Nhanh</h2>
            <div className="space-y-4">
              <Link
                to="/admin/products"
                className="block bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-xl hover:shadow-lg transition-all transform hover:scale-105"
              >
                <div className="flex items-center gap-3">
                  <Package size={24} />
                  <div>
                    <p className="font-bold">Quản Lý Sản Phẩm</p>
                    <p className="text-sm text-blue-100">Thêm, sửa, xóa sản phẩm</p>
                  </div>
                </div>
              </Link>

              <Link
                to="/admin/orders"
                className="block bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-xl hover:shadow-lg transition-all transform hover:scale-105"
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag size={24} />
                  <div>
                    <p className="font-bold">Quản Lý Đơn Hàng</p>
                    <p className="text-sm text-green-100">Xem và xử lý đơn hàng</p>
                  </div>
                </div>
              </Link>
 
               <Link
                 to="/admin/vouchers"
                 className="block bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-xl hover:shadow-lg transition-all transform hover:scale-105"
               >
                 <div className="flex items-center gap-3">
                   <Tag size={24} />
                   <div>
                     <p className="font-bold">Quản Lý Voucher</p>
                     <p className="text-sm text-purple-100">Tạo, quản lý voucher</p>
                   </div>
                 </div>
               </Link>

               <Link
                 to="/admin/static-pages"
                 className="block bg-gradient-to-r from-pink-500 to-pink-600 text-white p-4 rounded-xl hover:shadow-lg transition-all transform hover:scale-105"
               >
                 <div className="flex items-center gap-3">
                   <FileText size={24} />
                   <div>
                     <p className="font-bold">Quản Lý Trang Tĩnh</p>
                     <p className="text-sm text-pink-100">Chính sách, liên hệ...</p>
                   </div>
                 </div>
               </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
