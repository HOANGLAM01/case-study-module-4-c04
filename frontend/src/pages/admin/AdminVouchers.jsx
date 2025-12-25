import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Search, Tag, Loader2, X, Save, AlertCircle, Check, Send, Users } from 'lucide-react'
import api from '../../services/api'

export default function AdminVouchers() {
  const [vouchers, setVouchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingVoucher, setEditingVoucher] = useState(null)
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    usageLimit: '',
    minOrderValue: '',
    maxDiscount: '',
    validFrom: '',
    validTo: '',
    active: true
  })
  const [saving, setSaving] = useState(false)
  
  // Send voucher modal states
  const [showSendModal, setShowSendModal] = useState(false)
  const [selectedVoucher, setSelectedVoucher] = useState(null)
  const [sending, setSending] = useState(false)
  const [usageLimit, setUsageLimit] = useState('')
  
  // User selection states
  const [users, setUsers] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([])
  const [userSearch, setUserSearch] = useState('')
  const [loadingUsers, setLoadingUsers] = useState(false)

  useEffect(() => {
    loadVouchers()
  }, [])

  const loadVouchers = async () => {
    try {
      setLoading(true)
      setError(null)
      // Use correct endpoint: /api/v1/vouchers (not /admin/vouchers)
      const response = await api.get('/vouchers', { 
        params: { page: 0, size: 100, sortBy: 'createdAt', sortDir: 'DESC' } 
      })
      console.log('Full response:', response)
      
      // API interceptor unwraps response.data, so we get ApiResponse
      // ApiResponse has { success: true, data: PageResponse, message: "..." }
      // PageResponse has { content: [], totalElements: x, ... }
      const voucherList = response?.data?.content || []
      console.log('Loaded vouchers:', voucherList)
      console.log('Is array?', Array.isArray(voucherList))
      
      setVouchers(Array.isArray(voucherList) ? voucherList : [])
    } catch (err) {
      console.error('Error loading vouchers:', err)
      setError('Không thể tải danh sách mã giảm giá. ' + (err.message || 'Lỗi không xác định'))
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (voucher = null) => {
    if (voucher) {
      setEditingVoucher(voucher)
      setFormData({
        code: voucher.code,
        description: voucher.description || '',
        discountType: voucher.discountType || 'PERCENTAGE',
        discountValue: voucher.discountValue || '',
        usageLimit: voucher.usageLimit || '',
        minOrderValue: voucher.minOrderValue || '',
        maxDiscount: voucher.maxDiscount || '',
        validFrom: voucher.validFrom ? voucher.validFrom.split('T')[0] : '',
        validTo: voucher.validTo ? voucher.validTo.split('T')[0] : '',
        active: voucher.active !== false
      })
    } else {
      setEditingVoucher(null)
      setFormData({
        code: '',
        description: '',
        discountType: 'PERCENTAGE',
        discountValue: '',
        usageLimit: '',
        minOrderValue: '',
        maxDiscount: '',
        validFrom: '',
        validTo: '',
        active: true
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingVoucher(null)
    setFormData({
      code: '',
      description: '',
      discountType: 'PERCENTAGE',
      discountValue: '',
      usageLimit: '',
      minOrderValue: '',
      maxDiscount: '',
      validFrom: '',
      validTo: '',
      active: true
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.code.trim()) {
      alert('Vui lòng nhập mã giảm giá!')
      return
    }
    if (!formData.discountValue) {
      alert('Vui lòng nhập giá trị giảm!')
      return
    }

    try {
      setSaving(true)
      const voucherData = {
        ...formData,
        discountValue: parseFloat(formData.discountValue),
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        minOrderValue: formData.minOrderValue ? parseFloat(formData.minOrderValue) : null,
        maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : null,
        // Convert date to LocalDateTime format (add time if not present)
        validFrom: formData.validFrom ? `${formData.validFrom}T00:00:00` : null,
        validTo: formData.validTo ? `${formData.validTo}T23:59:59` : null
      }

      if (editingVoucher) {
        await api.put(`/vouchers/${editingVoucher.id}`, voucherData)
        alert('Cập nhật mã giảm giá thành công!')
      } else {
        await api.post('/vouchers', voucherData)
        alert('Thêm mã giảm giá thành công!')
      }

      handleCloseModal()
      await loadVouchers()
    } catch (err) {
      console.error('Error saving voucher:', err)
      const errorMsg = err.response?.data?.message || 'Không thể lưu mã giảm giá. ' + err.message
      alert(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (voucherId) => {
    if (!confirm('Bạn có chắc muốn xóa mã giảm giá này?')) return

    try {
      await api.delete(`/vouchers/${voucherId}`)
      alert('Xóa mã giảm giá thành công!')
      await loadVouchers()
    } catch (err) {
      console.error('Error deleting voucher:', err)
      const errorMsg = err.message || 'Không thể xóa mã giảm giá.'
      alert(errorMsg)
    }
  }

  const handleOpenSendModal = async (voucher) => {
    setSelectedVoucher(voucher)
    setShowSendModal(true)
    setUsageLimit(voucher.usageLimit || '')
    setSelectedUsers([])
    
    // Debug: Check user info
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const token = localStorage.getItem('token')
    console.log('=== DEBUG USER INFO ===')
    console.log('Current user:', user)
    console.log('Has token:', !!token)
    console.log('User role:', user.role)
    console.log('User email:', user.email)
    console.log('Token preview:', token ? token.substring(0, 50) + '...' : 'NO TOKEN')
    console.log('======================')
    
    await loadUsers()
  }

  const handleCloseSendModal = () => {
    setShowSendModal(false)
    setSelectedVoucher(null)
    setUsageLimit('')
    setSelectedUsers([])
    setUsers([])
    setUserSearch('')
  }

  const loadUsers = async (keyword = '') => {
    try {
      setLoadingUsers(true)
      console.log('Loading users with keyword:', keyword)
      
      const params = {}
      if (keyword && keyword.trim()) {
        params.keyword = keyword.trim()
      }
      
      console.log('Request params:', params)
      const response = await api.get('/vouchers/users/search', { params })
      console.log('Users API full response:', response)
      
      // API interceptor unwraps response.data, so response IS the data
      const userData = response || []
      console.log('Parsed user data:', userData, 'Is array?', Array.isArray(userData))
      
      setUsers(Array.isArray(userData) ? userData : [])
    } catch (err) {
      console.error('Error loading users:', err)
      console.error('Error response:', err.response?.data)
      console.error('Error status:', err.response?.status)
      setUsers([])
    } finally {
      setLoadingUsers(false)
    }
  }

  const handleUserSearchChange = (e) => {
    const value = e.target.value
    setUserSearch(value)
    loadUsers(value)
  }

  const handleUserSelect = (user) => {
    if (selectedUsers.find(u => u.id === user.id)) {
      setSelectedUsers(selectedUsers.filter(u => u.id !== user.id))
    } else {
      setSelectedUsers([...selectedUsers, user])
    }
  }

  const handleSelectAllUsers = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers([...users])
    }
  }

  const handleSendToAllUsers = async () => {
    if (!confirm(`Bạn có chắc muốn gửi voucher "${selectedVoucher.code}" cho TẤT CẢ người dùng?`)) return

    try {
      setSending(true)
      const params = usageLimit ? { usageLimit: parseInt(usageLimit) } : {}
      const response = await api.post(`/vouchers/${selectedVoucher.id}/send-to-all`, null, { params })
      const result = response.data || response
      
      let message = `Đã gửi thành công cho ${result.successCount} người dùng!`
      if (result.skippedAdmins > 0) {
        message += `\nĐã bỏ qua ${result.skippedAdmins} admin.`
      }
      if (result.failedCount > 0) {
        message += `\nThất bại: ${result.failedCount} người dùng`
      }
      
      alert(message)
      handleCloseSendModal()
    } catch (err) {
      console.error('Error sending voucher:', err)
      const errorMsg = err.response?.data?.message || 'Không thể gửi voucher. ' + err.message
      alert(errorMsg)
    } finally {
      setSending(false)
    }
  }

  const handleSendToSelectedUsers = async () => {
    if (selectedUsers.length === 0) {
      alert('Vui lòng chọn ít nhất một người dùng!')
      return
    }

    if (!confirm(`Bạn có chắc muốn gửi voucher cho ${selectedUsers.length} người dùng đã chọn?`)) return

    try {
      setSending(true)
      const response = await api.post(`/vouchers/${selectedVoucher.id}/send-to-multiple`, {
        userIds: selectedUsers.map(u => u.id),
        usageLimit: usageLimit ? parseInt(usageLimit) : null
      })
      const result = response.data || response
      
      let message = `Đã gửi thành công cho ${result.successCount} người dùng!`
      if (result.skippedAdmins > 0) {
        message += `\nĐã bỏ qua ${result.skippedAdmins} admin.`
      }
      if (result.failedCount > 0) {
        message += `\nThất bại: ${result.failedCount} người dùng`
      }
      
      alert(message)
      handleCloseSendModal()
    } catch (err) {
      console.error('Error sending voucher:', err)
      const errorMsg = err.response?.data?.message || 'Không thể gửi voucher. ' + err.message
      alert(errorMsg)
    } finally {
      setSending(false)
    }
  }

  const filteredVouchers = vouchers.filter(voucher =>
    voucher.code?.toLowerCase().includes(search.toLowerCase()) ||
    voucher.description?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải mã giảm giá...</p>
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
            onClick={loadVouchers}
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
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
              <Tag className="text-primary" size={36} />
              Quản Lý Mã Giảm Giá
            </h1>
            <p className="text-gray-600">
              Tổng số mã: <span className="font-bold text-primary">{vouchers.length}</span>
            </p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl hover:shadow-2xl transition-all transform hover:scale-105 flex items-center gap-3 font-bold text-lg"
          >
            <Plus size={24} />
            Thêm Mã Mới
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-lg mb-8 p-6">
          <div className="relative">
            <Search className="absolute left-5 top-4 text-gray-400" size={24} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm mã giảm giá..."
              className="w-full pl-14 pr-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-lg transition-all"
            />
          </div>
        </div>

        {/* Vouchers Table */}
        {filteredVouchers.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Tag className="text-gray-300 mx-auto mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">Chưa có mã giảm giá</h3>
            <p className="text-gray-500">Tạo mã giảm giá mới để bắt đầu</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredVouchers.map((voucher, index) => (
              <div 
                key={voucher.id} 
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex flex-col md:flex-row items-stretch">
                  {/* Left Side - Voucher Code & Discount */}
                  <div className="bg-gradient-to-br from-primary to-green-600 text-white p-6 md:w-1/4 flex flex-col justify-center items-center">
                    <Tag size={32} className="mb-3" />
                    <h3 className="text-3xl font-extrabold mb-2 tracking-wide">{voucher.code}</h3>
                    <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                      {voucher.discountType === 'PERCENTAGE' ? (
                        <span className="text-2xl font-bold">-{voucher.discountValue}%</span>
                      ) : (
                        <span className="text-xl font-bold">-{voucher.discountValue.toLocaleString()}đ</span>
                      )}
                    </div>
                  </div>

                  {/* Middle - Info */}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-gray-700 text-lg font-medium mb-4">{voucher.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                              <span className="text-gray-600 font-bold text-sm">👥</span>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Lượt sử dụng</p>
                              <p className="font-bold text-gray-800">
                                {voucher.usageCount || 0} / {voucher.usageLimit || '∞'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                              <span className="text-gray-600 font-bold text-sm">📅</span>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Hạn sử dụng</p>
                              <p className="font-bold text-gray-800">
                                {voucher.validTo ? new Date(voucher.validTo).toLocaleDateString('vi-VN') : 'Vô hạn'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="ml-4">
                        {voucher.active ? (
                          <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-bold flex items-center gap-2">
                            <Check size={18} />
                            <span>Hoạt động</span>
                          </div>
                        ) : (
                          <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg font-bold">
                            Tắt
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Side - Actions */}
                  <div className="bg-gray-50 p-6 md:w-auto flex flex-col justify-center gap-3 border-l border-gray-200">
                    <button
                      onClick={() => handleOpenSendModal(voucher)}
                      className="bg-gradient-to-r from-primary to-green-600 text-white px-5 py-2.5 rounded-lg hover:shadow-lg transition-all font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
                      title="Gửi voucher cho người dùng"
                    >
                      <Send size={16} />
                      Gửi
                    </button>
                    <button
                      onClick={() => handleOpenModal(voucher)}
                      className="bg-blue-500 text-white px-5 py-2.5 rounded-lg hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <Edit size={16} />
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(voucher.id)}
                      className="bg-red-500 text-white px-5 py-2.5 rounded-lg hover:bg-red-600 transition-colors font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <Trash2 size={16} />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-primary to-green-600 text-white p-6 rounded-t-3xl flex justify-between items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Tag size={28} />
                {editingVoucher ? 'Sửa Mã Giảm Giá' : 'Thêm Mã Giảm Giá Mới'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-white hover:bg-white/20 rounded-full p-2 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Mã Code <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="VD: SAVE10..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Loại Giảm <span className="text-red-500">*</span></label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  >
                    <option value="PERCENTAGE">Phần Trăm (%)</option>
                    <option value="FIXED">Số Tiền Cố Định (đ)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Giá Trị Giảm <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                    placeholder={formData.discountType === 'PERCENTAGE' ? 'VD: 10' : 'VD: 50000'}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Số Lần Tối Đa</label>
                  <input
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="Để trống = Không giới hạn"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Giá Trị Đơn Hàng Tối Thiểu</label>
                  <input
                    type="number"
                    value={formData.minOrderValue}
                    onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })}
                    placeholder="VD: 100000 (đ)"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Giảm Giá Tối Đa</label>
                  <input
                    type="number"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    placeholder="VD: 50000 (đ)"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Mô Tả</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả mã giảm giá..."
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Ngày Bắt Đầu Hiệu Lực</label>
                  <input
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Ngày Kết Thúc Hiệu Lực</label>
                  <input
                    type="date"
                    value={formData.validTo}
                    onChange={(e) => setFormData({ ...formData, validTo: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <label htmlFor="active" className="text-sm font-bold text-gray-700">
                  Kích hoạt mã giảm giá
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-xl font-bold text-lg hover:bg-gray-300 transition-all"
                  disabled={saving}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-primary to-green-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Đang lưu...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      {editingVoucher ? 'Cập Nhật' : 'Thêm Mới'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Send Voucher Modal */}
      {showSendModal && selectedVoucher && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 animate-fade-in my-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Send className="text-white" size={24} />
                </div>
                Gửi Voucher
              </h2>
              <button
                onClick={handleCloseSendModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={28} />
              </button>
            </div>

            {/* Voucher Info */}
            <div className="bg-gradient-to-r from-primary/10 to-green-100 rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl font-bold text-primary">{selectedVoucher.code}</span>
                <span className={`px-3 py-1 rounded-full font-semibold text-sm ${
                  selectedVoucher.discountType === 'PERCENTAGE' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {selectedVoucher.discountType === 'PERCENTAGE' 
                    ? `${selectedVoucher.discountValue}%` 
                    : `${selectedVoucher.discountValue.toLocaleString()}đ`}
                </span>
              </div>
              <p className="text-gray-700 text-sm">{selectedVoucher.description}</p>
            </div>

            {/* Usage Limit Input */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Số lượng sử dụng cho mỗi người (để trống = không giới hạn)
              </label>
              <input
                type="number"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="VD: 1, 2, 3..."
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                min="1"
              />
            </div>

            {/* User Search & Selection */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tìm kiếm người dùng
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  value={userSearch}
                  onChange={handleUserSearchChange}
                  placeholder="Tìm theo email hoặc tên..."
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
              </div>
            </div>

            {/* Users List */}
            <div className="mb-4 max-h-60 overflow-y-auto border-2 border-gray-200 rounded-lg">
              {loadingUsers ? (
                <div className="text-center py-8">
                  <Loader2 className="animate-spin text-primary mx-auto" size={32} />
                  <p className="text-gray-500 mt-2">Đang tải...</p>
                </div>
              ) : users.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Không tìm thấy người dùng</p>
                </div>
              ) : (
                <div>
                  <div className="bg-gray-50 px-4 py-2 border-b flex items-center gap-2 sticky top-0">
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === users.length && users.length > 0}
                      onChange={handleSelectAllUsers}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-semibold text-gray-700">
                      Chọn tất cả ({selectedUsers.length}/{users.length})
                    </span>
                  </div>
                  {users.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => handleUserSelect(user)}
                      className="px-4 py-3 border-b hover:bg-gray-50 cursor-pointer flex items-center gap-3"
                    >
                      <input
                        type="checkbox"
                        checked={selectedUsers.some(u => u.id === user.id)}
                        onChange={() => {}}
                        className="w-4 h-4"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{user.fullName || 'N/A'}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Send Options */}
            <div className="space-y-3">
              <button
                onClick={handleSendToSelectedUsers}
                disabled={sending || selectedUsers.length === 0}
                className="w-full bg-gradient-to-r from-primary to-green-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Gửi Cho {selectedUsers.length} Người Đã Chọn
                  </>
                )}
              </button>

              <button
                onClick={handleSendToAllUsers}
                disabled={sending}
                className="w-full bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-all font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <Users size={20} />
                    Gửi Cho Tất Cả Người Dùng
                  </>
                )}
              </button>

              <button
                onClick={handleCloseSendModal}
                className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
              >
                Hủy
              </button>
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-800">
                <strong>Lưu ý:</strong> Chỉ gửi cho người dùng (USER), không gửi cho admin. Người đã có voucher sẽ bị bỏ qua.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
