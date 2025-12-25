import { useState, useEffect } from 'react'
import { Gift, Loader2, AlertCircle, Tag, Calendar, CheckCircle, Copy, Percent, DollarSign } from 'lucide-react'
import api from '../services/api'
import { useDispatch } from 'react-redux'
import { showNotification } from '../redux/slices/uiSlice'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function UserVouchers() {
  const [vouchers, setVouchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const dispatch = useDispatch()

  useEffect(() => {
    loadVouchers()
  }, [])

  const loadVouchers = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch user's personal vouchers
      const response = await api.get('/user-vouchers/my-vouchers')
      console.log('Raw response:', response)
      
      const userVouchersData = unwrapData(response)
      console.log('Unwrapped data:', userVouchersData)
      
      // Extract voucher data from user vouchers
      let myVouchers = []
      
      if (Array.isArray(userVouchersData)) {
        myVouchers = userVouchersData
          .map(uv => {
            console.log('User voucher item:', uv)
            return uv.voucher || uv
          })
          .filter(v => v !== null && v !== undefined && v.code)
      } else if (userVouchersData && typeof userVouchersData === 'object') {
        // If it's a single object, wrap it in an array
        myVouchers = [userVouchersData.voucher || userVouchersData]
          .filter(v => v !== null && v !== undefined && v.code)
      }
      
      console.log('Processed vouchers:', myVouchers)
      setVouchers(myVouchers)
    } catch (err) {
      console.error('Error loading vouchers:', err)
      console.error('Error details:', err.response?.data || err.message)
      setError('Không thể tải danh sách voucher. Vui lòng đăng nhập lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code)
    dispatch(showNotification({ type: 'success', message: `Đã sao chép mã ${code}!` }))
  }

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '0đ'
    const numeric = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(numeric)) return '0đ'
    return `${numeric.toLocaleString('vi-VN')}đ`
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Không giới hạn'
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const getDiscountText = (voucher) => {
    if (voucher.discountType === 'PERCENTAGE') {
      return `Giảm ${voucher.discountValue}%`
    } else if (voucher.discountType === 'FIXED_AMOUNT') {
      return `Giảm ${formatCurrency(voucher.discountValue)}`
    }
    return 'Giảm giá'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải voucher...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-md text-center">
          <AlertCircle className="text-red-500 mx-auto mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Lỗi</h2>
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

  if (vouchers.length === 0 && !loading && !error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Gift size={48} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-4">Chưa có voucher</h1>
            <p className="text-gray-600 text-lg mb-4">
              Bạn chưa có voucher nào trong tài khoản.
            </p>
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-8 text-left">
              <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                <AlertCircle className="text-blue-600" size={20} />
                Làm thế nào để nhận voucher?
              </h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <span><strong>Đăng ký mới:</strong> Nhận voucher chào mừng WELCOME10 (giảm 10%)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <span><strong>Khuyến mãi:</strong> Theo dõi để nhận voucher từ các chương trình khuyến mãi</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <span><strong>Sự kiện:</strong> Tham gia sự kiện để nhận voucher đặc biệt</span>
                </li>
              </ul>
            </div>
            <button
              onClick={loadVouchers}
              className="bg-gradient-to-r from-primary to-green-600 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all inline-flex items-center gap-2"
            >
              <Gift size={20} />
              Làm Mới
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Gift size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Voucher Của Tôi</h1>
              <p className="text-gray-600 mt-1">
                Bạn có <span className="font-bold text-primary">{vouchers.length}</span> voucher khả dụng
              </p>
            </div>
          </div>
        </div>

        {/* Vouchers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vouchers.map((voucher) => (
            <div
              key={voucher.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1"
            >
              {/* Header */}
              <div className={`p-6 ${
                voucher.discountType === 'PERCENTAGE' 
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500' 
                  : 'bg-gradient-to-br from-blue-500 to-cyan-500'
              } text-white`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {voucher.discountType === 'PERCENTAGE' ? (
                      <Percent size={24} />
                    ) : (
                      <DollarSign size={24} />
                    )}
                    <span className="text-sm font-semibold opacity-90">
                      {voucher.discountType === 'PERCENTAGE' ? 'Phần trăm' : 'Số tiền'}
                    </span>
                  </div>
                  <Tag size={20} />
                </div>
                <h3 className="text-3xl font-bold mb-2">{getDiscountText(voucher)}</h3>
                {voucher.maxDiscount && voucher.discountType === 'PERCENTAGE' && (
                  <p className="text-sm opacity-90">Tối đa {formatCurrency(voucher.maxDiscount)}</p>
                )}
              </div>

              {/* Body */}
              <div className="p-6">
                <h4 className="font-bold text-gray-800 text-lg mb-2">{voucher.description || 'Mã giảm giá'}</h4>
                
                {/* Code */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 mb-4 border-2 border-dashed border-gray-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Mã voucher</p>
                      <p className="text-xl font-bold text-primary">{voucher.code}</p>
                    </div>
                    <button
                      onClick={() => handleCopyCode(voucher.code)}
                      className="bg-primary text-white p-3 rounded-lg hover:bg-green-700 transition-all"
                      title="Sao chép mã"
                    >
                      <Copy size={18} />
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 text-sm text-gray-600">
                  {voucher.minOrderValue && voucher.minOrderValue > 0 && (
                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <span>Đơn tối thiểu: {formatCurrency(voucher.minOrderValue)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-blue-500" />
                    <span>HSD: {formatDate(voucher.validTo)}</span>
                  </div>
                  {voucher.usageLimit && voucher.usageLimit > 0 ? (
                    <div className="flex items-center gap-2">
                      <Tag size={16} className="text-purple-500" />
                      <span>Còn lại: {voucher.usageLimit - (voucher.usageCount || 0)} lượt</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Tag size={16} className="text-green-500" />
                      <span className="font-semibold text-green-600">Không giới hạn số lượt</span>
                    </div>
                  )}
                </div>

                {/* Action */}
                <button
                  onClick={() => handleCopyCode(voucher.code)}
                  className="w-full mt-4 bg-gradient-to-r from-primary to-green-600 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all transform hover:scale-105"
                >
                  Sao Chép Mã
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info */}
        <div className="mt-12 bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={24} />
            <div>
              <h3 className="font-bold text-blue-900 mb-2">Lưu ý khi sử dụng voucher</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Mỗi đơn hàng chỉ áp dụng được 1 voucher</li>
                <li>• Voucher không thể đổi thành tiền mặt</li>
                <li>• Kiểm tra điều kiện áp dụng trước khi sử dụng</li>
                <li>• Voucher hết hạn sẽ không thể sử dụng</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

