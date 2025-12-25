import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, MapPin, Edit2, Save, X, Package, Heart, Gift, Award } from 'lucide-react'
import { showNotification } from '../redux/slices/uiSlice'
import { setUser } from '../redux/slices/authSlice'
import api from '../services/api'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function Profile() {
  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [stats, setStats] = useState({ orders: 0, favorites: 0, vouchers: 0 })
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      // Load orders count
      const ordersResponse = await api.get('/orders', { params: { page: 0, size: 1 } })
      const ordersData = unwrapData(ordersResponse)
      const ordersCount = ordersData?.totalElements || ordersData?.content?.length || 0

      // Load favorites count from API
      let favoritesCount = 0
      try {
        const favoritesResponse = await api.get('/favorites')
        const favoritesData = unwrapData(favoritesResponse)
        favoritesCount = Array.isArray(favoritesData) ? favoritesData.length : 0
      } catch (favError) {
        console.error('Error loading favorites:', favError)
        favoritesCount = 0
      }

      // Load vouchers count - Get user's personal vouchers only
      try {
        const vouchersResponse = await api.get('/user-vouchers/my-vouchers')
        const vouchersData = unwrapData(vouchersResponse)
        const vouchersCount = Array.isArray(vouchersData) ? vouchersData.length : 0
        
        setStats({ 
          orders: ordersCount, 
          favorites: favoritesCount,
          vouchers: vouchersCount 
        })
      } catch (voucherError) {
        console.error('Error loading vouchers:', voucherError)
        setStats({ orders: ordersCount, favorites: favoritesCount, vouchers: 0 })
      }
    } catch (error) {
      console.error('Error loading stats:', error)
      setStats({ orders: 0, favorites: 0, vouchers: 0 })
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    
    // Clear error when user types
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' })
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    // Validate fullName
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Họ và tên không được để trống'
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Họ và tên phải có ít nhất 2 ký tự'
    } else if (formData.fullName.trim().length > 100) {
      newErrors.fullName = 'Họ và tên không được quá 100 ký tự'
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email.trim()) {
      newErrors.email = 'Email không được để trống'
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Email không hợp lệ'
    }
    
    // Validate phone (Vietnamese phone number)
    const phoneRegex = /^(0|\+84)[0-9]{9,10}$/
    if (formData.phone && !phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Số điện thoại không hợp lệ (VD: 0901234567)'
    }
    
    // Validate address
    if (formData.address && formData.address.trim().length > 500) {
      newErrors.address = 'Địa chỉ không được quá 500 ký tự'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!validateForm()) {
      dispatch(showNotification({ 
        type: 'error', 
        message: 'Vui lòng kiểm tra lại thông tin!' 
      }))
      return
    }
    
    setLoading(true)
    try {
      const response = await api.put('/auth/profile', formData)
      const updatedUser = unwrapData(response)
      
      // Update Redux state with new user data
      dispatch(setUser({
        ...user,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        updatedAt: updatedUser.updatedAt
      }))
      
      dispatch(showNotification({ 
        type: 'success', 
        message: 'Cập nhật thông tin thành công!' 
      }))
      setIsEditing(false)
      
      // Update local form data to reflect changes
      setFormData({
        fullName: updatedUser.fullName || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
        address: updatedUser.address || ''
      })
    } catch (error) {
      console.error('Error updating profile:', error)
      dispatch(showNotification({ 
        type: 'error', 
        message: error.response?.data?.message || error.message || 'Cập nhật thất bại. Vui lòng thử lại!' 
      }))
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || ''
    })
    setErrors({})
    setIsEditing(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Hồ Sơ Của Tôi</h1>
          <p className="text-gray-600">Quản lý thông tin cá nhân của bạn</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              {/* Avatar */}
              <div className="mb-6">
                <div className="w-32 h-32 bg-gradient-to-br from-primary to-green-600 rounded-full mx-auto flex items-center justify-center text-white text-5xl font-bold shadow-xl">
                  {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                </div>
              </div>

              {/* Name */}
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{user?.fullName || 'Người dùng'}</h2>
              <p className="text-gray-600 mb-1">@{user?.username || 'username'}</p>
              
              {/* Role Badge */}
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-4 py-2 rounded-full font-bold text-sm mt-4 shadow-lg">
                {user?.role === 'ADMIN' ? (
                  <>
                    <Award size={16} />
                    Quản Trị Viên
                  </>
                ) : (
                  <>
                    <Award size={16} />
                    Thành Viên
                  </>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-gray-200">
                <div>
                  <div className="text-3xl font-bold text-primary">{stats.orders}</div>
                  <div className="text-sm text-gray-600 mt-1">Đơn Hàng</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary">{stats.vouchers}</div>
                  <div className="text-sm text-gray-600 mt-1">Voucher</div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800">Thông Tin Cá Nhân</h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all transform hover:scale-105"
                  >
                    <Edit2 size={18} />
                    Chỉnh Sửa
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                    >
                      <X size={18} />
                      Hủy
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Đang lưu...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          Lưu
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-gray-400" size={20} />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all ${
                        !isEditing ? 'bg-gray-50 cursor-not-allowed border-gray-300' : errors.fullName ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'
                      }`}
                      placeholder="Nhập họ và tên của bạn"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                      <span>⚠️</span> {errors.fullName}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all ${
                        !isEditing ? 'bg-gray-50 cursor-not-allowed border-gray-300' : errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'
                      }`}
                      placeholder="example@email.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                      <span>⚠️</span> {errors.email}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 text-gray-400" size={20} />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all ${
                        !isEditing ? 'bg-gray-50 cursor-not-allowed border-gray-300' : errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'
                      }`}
                      placeholder="0901234567"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                      <span>⚠️</span> {errors.phone}
                    </p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Địa chỉ
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 text-gray-400" size={20} />
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={!isEditing}
                      rows="3"
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all resize-none ${
                        !isEditing ? 'bg-gray-50 cursor-not-allowed border-gray-300' : errors.address ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'
                      }`}
                      placeholder="Nhập địa chỉ của bạn..."
                    />
                  </div>
                  {errors.address && (
                    <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                      <span>⚠️</span> {errors.address}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Additional Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {/* Orders */}
          <div 
            onClick={() => navigate('/orders')}
            className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 cursor-pointer"
          >
            <Package size={48} className="mb-3" />
            <h3 className="text-xl font-bold mb-2">Đơn Hàng</h3>
            <p className="text-blue-100 mb-4">Xem lịch sử đơn hàng của bạn</p>
            <div className="text-3xl font-bold">{stats.orders} đơn</div>
          </div>

          {/* Favorites */}
          <div 
            onClick={() => navigate('/favorites')}
            className="bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 cursor-pointer"
          >
            <Heart size={48} className="mb-3" />
            <h3 className="text-xl font-bold mb-2">Yêu Thích</h3>
            <p className="text-pink-100 mb-4">Món ăn yêu thích của bạn</p>
            <div className="text-3xl font-bold">{stats.favorites} món</div>
          </div>

          {/* Vouchers */}
          <div 
            onClick={() => navigate('/vouchers')}
            className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 cursor-pointer"
          >
            <Gift size={48} className="mb-3" />
            <h3 className="text-xl font-bold mb-2">Voucher</h3>
            <p className="text-orange-100 mb-4">Mã giảm giá của bạn</p>
            <div className="text-3xl font-bold">{stats.vouchers} mã</div>
          </div>
        </div>
      </div>
    </div>
  )
}

