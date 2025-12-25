import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { CreditCard, Wallet, Truck, Smartphone, Tag, Check, X, Loader2, AlertCircle, MapPin } from 'lucide-react'
import api from '../services/api'
import { clearCart } from '../redux/slices/cartSlice'
import { showNotification } from '../redux/slices/uiSlice'
import AddressMap from '../components/AddressMap'

export default function Checkout() {
  const navigate = useNavigate()
  const { items, total } = useSelector((state) => state.cart)
  const { user } = useSelector((state) => state.auth)
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [shippingFee, setShippingFee] = useState(15000)
  const [voucherCode, setVoucherCode] = useState('')
  const [appliedVoucher, setAppliedVoucher] = useState(null)
  const [voucherError, setVoucherError] = useState('')
  const [voucherLoading, setVoucherLoading] = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [mapOpen, setMapOpen] = useState(false)
  const dispatch = useDispatch()

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    note: '',
    lat: null,
    lng: null,
    shippingInfo: null
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSelectAddress = (addressData) => {
    // addressData có thể là string (từ user input) hoặc object (từ map)
    if (typeof addressData === 'string') {
      setFormData({ ...formData, address: addressData })
    } else {
      // Object từ map: { address, lat, lng, shippingInfo }
      setFormData({ 
        ...formData, 
        address: addressData.address,
        lat: addressData.lat,
        lng: addressData.lng,
        shippingInfo: addressData.shippingInfo
      })
      // Update shipping fee from calculated data
      if (addressData.shippingInfo && addressData.shippingInfo.shippingFee) {
        setShippingFee(addressData.shippingInfo.shippingFee)
      }
    }
    setMapOpen(false)
  }

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) {
      setVoucherError('Vui lòng nhập mã giảm giá')
      return
    }

    if (total <= 0) {
      setVoucherError('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi áp dụng mã giảm giá')
      return
    }

    try {
      setVoucherLoading(true)
      setVoucherError('')
      
      const response = await api.post('/vouchers/validate', { 
        code: voucherCode.toUpperCase(),
        orderAmount: total.toString()
      })
      // Handle nested response: response.data contains ApiResponse, response.data.data contains result map
      const responseData = response?.data?.data || response?.data
      const voucher = responseData?.voucher || responseData
      
      if (voucher) {
        setAppliedVoucher(voucher)
        setVoucherCode('')
      } else {
        setVoucherError('Mã giảm giá không hợp lệ')
      }
    } catch (err) {
      console.error('Error applying voucher:', err)
      let errorMsg = ''

      // Because axios interceptor returns either ApiResponse or string, handle both
      const apiError = err && typeof err === 'object' && (err.status || err.message || err.error)
        ? err
        : undefined

      if (typeof err === 'string') {
        errorMsg = err
      } else if (apiError) {
        // Prefer message field (except validation wrapper)
        if (apiError.message && apiError.message !== 'Validation failed') {
          errorMsg = apiError.message
        }

        // Validation errors
        if (!errorMsg && apiError.message === 'Validation failed' && apiError.error) {
          const errors = apiError.error
          const firstKey = Object.keys(errors)[0]
          if (firstKey && errors[firstKey]) {
            errorMsg = errors[firstKey]
          }
        }

        // Nested error message
        if (!errorMsg && apiError.error?.message) {
          errorMsg = apiError.error.message
        }

        // Error as plain string
        if (!errorMsg && typeof apiError.error === 'string') {
          errorMsg = apiError.error
        }

        // Status-based fallback
        if (!errorMsg && apiError.status) {
          if (apiError.status === 404) {
            errorMsg = 'Mã giảm giá không tồn tại'
          } else if (apiError.status === 400) {
            errorMsg = 'Không thể áp dụng mã giảm giá. Vui lòng kiểm tra điều kiện sử dụng'
          }
        }
      }

      if (!errorMsg) {
        errorMsg = 'Mã giảm giá không tồn tại hoặc đã hết hạn'
      }

      setVoucherError(errorMsg)
    } finally {
      setVoucherLoading(false)
    }
  }

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null)
    setVoucherCode('')
    setVoucherError('')
  }

  const calculateDiscountAmount = () => {
    if (!appliedVoucher) return 0
    
    if (appliedVoucher.discountType === 'PERCENTAGE') {
      return Math.floor(total * (appliedVoucher.discountValue / 100))
    } else if (appliedVoucher.discountType === 'FIXED_AMOUNT') {
      return appliedVoucher.discountValue
    }
    return 0
  }

  const discountAmount = calculateDiscountAmount()
  const finalTotal = Math.max(0, total - discountAmount) + shippingFee

  const unwrapApiResponse = (payload) => {
    if (!payload || typeof payload !== 'object') return payload
    if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
      return unwrapApiResponse(payload.data)
    }
    return payload
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      setOrderError('Bạn cần đăng nhập để đặt hàng.')
      return
    }

    // Validate address must mention Hanoi
    const addressStr = typeof formData.address === 'string' ? formData.address : formData.address?.address || ''
    if (!addressStr.toLowerCase().includes('hanoi') && !addressStr.toLowerCase().includes('hà nội')) {
      setOrderError('Địa chỉ phải nằm trong nội thành Hà Nội')
      return
    }

    setOrderLoading(true)
    setOrderError('')

    try {
      const orderData = {
        shippingAddress: typeof formData.address === 'string' ? formData.address : formData.address?.address || '',
        shippingPhone: formData.phone,
        couponCode: appliedVoucher ? appliedVoucher.code : null,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          customization: item.customization || null,
          toppingDetails: item.toppingDetails || null,
        })),
      }

      const response = await api.post('/orders', orderData)
      const statusCode = response?.status
      const orderPayload = unwrapApiResponse(response)

      if ((statusCode === 201 || statusCode === 200) && orderPayload?.id) {
        dispatch(clearCart())
        
        // Handle different payment methods
        if (paymentMethod === 'MOMO') {
          // Create MoMo payment
          try {
            const momoResponse = await api.post('/payment/momo/create', null, {
              params: { orderId: orderPayload.id }
            })
            const momoData = unwrapApiResponse(momoResponse)
            
            if (momoData?.payUrl) {
              dispatch(showNotification({ 
                type: 'success', 
                message: 'Đang chuyển đến trang thanh toán MoMo...' 
              }))
              // Redirect to MoMo payment page
              window.location.href = momoData.payUrl
            } else {
              throw new Error('Không thể tạo link thanh toán MoMo')
            }
          } catch (momoErr) {
            console.error('Error creating MoMo payment:', momoErr)
            setOrderError('Không thể tạo thanh toán MoMo. Vui lòng thử phương thức khác.')
            dispatch(showNotification({ 
              type: 'error', 
              message: 'Lỗi thanh toán MoMo. Vui lòng thử lại.' 
            }))
          }
        } else if (paymentMethod === 'VNPAY') {
          // TODO: Implement VNPay payment
          dispatch(showNotification({ type: 'info', message: 'VNPay đang được phát triển' }))
          navigate('/order-confirmation', { state: { orderId: orderPayload.id, order: orderPayload } })
        } else {
          // COD payment
          dispatch(showNotification({ type: 'success', message: 'Đặt hàng thành công!' }))
          navigate('/order-confirmation', { state: { orderId: orderPayload.id, order: orderPayload } })
        }
      } else {
        setOrderError('Đặt hàng thất bại. Vui lòng thử lại.')
      }
    } catch (err) {
      console.error('Error creating order:', err)
      const apiError = err && typeof err === 'object' ? err : null
      const errorMessage = apiError?.message || apiError?.error || (typeof err === 'string' ? err : null)
      const finalMessage = typeof errorMessage === 'string' && errorMessage.trim().length > 0
        ? errorMessage
        : 'Đặt hàng thất bại. Vui lòng thử lại.'
      setOrderError(finalMessage)
      dispatch(showNotification({ type: 'error', message: finalMessage }))
    } finally {
      setOrderLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Thanh Toán Đơn Hàng</h1>
          <p className="text-gray-600">Vui lòng điền đầy đủ thông tin để hoàn tất đơn hàng</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Address */}
            <div className="bg-white rounded-2xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3 pb-6 border-b-2 border-gray-200">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-green-600 rounded-xl flex items-center justify-center">
                  <Truck size={24} className="text-white" />
                </div>
                Địa Chỉ Giao Hàng
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Địa chỉ giao hàng <span className="text-red-500">*</span>
                    <span className="text-xs text-gray-500 ml-2">(Chỉ giao nội thành Hà Nội)</span>
                  </label>
                  <div className="flex gap-2">
                    <textarea
                      name="address"
                      value={typeof formData.address === 'string' ? formData.address : formData.address?.address || ''}
                      onChange={handleChange}
                      rows="3"
                      placeholder="VD: Số nhà, tên đường, phường/quận, Hà Nội..."
                      className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setMapOpen(true)}
                      className="bg-gradient-to-br from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all flex items-center gap-2 font-semibold whitespace-nowrap h-fit"
                    >
                      <MapPin size={18} />
                      Mở Bản Đồ
                    </button>
                  </div>
                  {formData.shippingInfo && (
                    <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Khoảng cách: <strong>{formData.shippingInfo.distanceKm} km</strong></span>
                        <span className="text-gray-600">Thời gian: <strong>{formData.shippingInfo.estimatedTime}</strong></span>
                      </div>
                    </div>
                  )}
                  {formData.address && (() => {
                    const addressStr = typeof formData.address === 'string' ? formData.address : formData.address?.address || ''
                    return !addressStr.toLowerCase().includes('hà nội') && !addressStr.toLowerCase().includes('hanoi')
                  })() && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <AlertCircle size={16} />
                      Chúng tôi chỉ giao hàng nội thành Hà Nội
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú thêm</label>
                  <textarea
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Ghi chú cho cửa hàng..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>

                {/* Payment Method */}
                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3 pb-6 border-b-2 border-gray-200">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-green-600 rounded-xl flex items-center justify-center">
                      <CreditCard size={24} className="text-white" />
                    </div>
                    Phương Thức Thanh Toán
                  </h2>

                  <div className="space-y-4">
                    <label className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                      paymentMethod === 'COD' 
                        ? 'border-primary bg-green-50 shadow-lg' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}>
                      <input
                        type="radio"
                        name="payment"
                        value="COD"
                        checked={paymentMethod === 'COD'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5"
                      />
                      <Wallet className="ml-4 text-primary" size={24} />
                      <div className="ml-4">
                        <p className="font-bold text-gray-800">Thanh toán khi nhận hàng (COD)</p>
                        <p className="text-sm text-gray-600">Thanh toán bằng tiền mặt khi nhận hàng</p>
                      </div>
                    </label>

                    <label className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                      paymentMethod === 'VNPAY' 
                        ? 'border-primary bg-green-50 shadow-lg' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}>
                      <input
                        type="radio"
                        name="payment"
                        value="VNPAY"
                        checked={paymentMethod === 'VNPAY'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5"
                      />
                      <CreditCard className="ml-4 text-blue-600" size={24} />
                      <div className="ml-4">
                        <p className="font-bold text-gray-800">Thanh toán VNPay</p>
                        <p className="text-sm text-gray-600">Thẻ tín dụng/Ghi nợ qua cổng VNPay</p>
                      </div>
                    </label>

                    <label className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                      paymentMethod === 'MOMO' 
                        ? 'border-primary bg-green-50 shadow-lg' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}>
                      <input
                        type="radio"
                        name="payment"
                        value="MOMO"
                        checked={paymentMethod === 'MOMO'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5"
                      />
                      <Smartphone className="ml-4 text-pink-600" size={24} />
                      <div className="ml-4">
                        <p className="font-bold text-gray-800">Thanh toán MoMo</p>
                        <p className="text-sm text-gray-600">Ví điện tử MoMo - Nhanh chóng tiện lợi</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Voucher Code */}
                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3 pb-6 border-b-2 border-gray-200">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-green-600 rounded-xl flex items-center justify-center">
                      <Tag size={24} className="text-white" />
                    </div>
                    Mã Giảm Giá
                  </h2>

                  {!appliedVoucher ? (
                    <div className="flex items-center gap-2 mb-4">
                      <input
                        type="text"
                        placeholder="Nhập mã giảm giá"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value)}
                        className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                        disabled={voucherLoading}
                      />
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        disabled={voucherLoading || !voucherCode.trim()}
                        className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                      >
                        {voucherLoading ? (
                          <>
                            <Loader2 className="animate-spin" size={18} />
                            Đang kiểm tra...
                          </>
                        ) : (
                          <>
                            <Check size={18} />
                            Áp Dụng
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-300 mb-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Check className="text-green-600" size={24} />
                          <div>
                            <p className="font-bold text-green-900">Mã giảm giá đã áp dụng</p>
                            <p className="text-sm text-green-700">{appliedVoucher.code}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveVoucher}
                          className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                        >
                          <X size={18} />
                        </button>
                      </div>
                      {appliedVoucher.description && (
                        <p className="text-sm text-green-700 ml-10">{appliedVoucher.description}</p>
                      )}
                    </div>
                  )}
                  {voucherError && (
                    <div className="text-red-500 text-sm mt-2 flex items-center bg-red-50 p-3 rounded-lg border border-red-200">
                      <AlertCircle className="mr-2" size={16} />
                      {voucherError}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-green-600 text-white py-4 rounded-xl font-bold text-xl hover:shadow-2xl transition-all transform hover:scale-105 mt-8 flex items-center justify-center gap-2"
                  disabled={orderLoading}
                >
                  {orderLoading ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <Check size={24} />
                  )}
                  🛒 Xác Nhận Đặt Hàng
                </button>
                {orderError && (
                  <div className="text-red-500 text-sm mt-4 flex items-center">
                    <AlertCircle className="mr-2" size={16} />
                    {orderError}
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl shadow-2xl p-8 sticky top-24">
              <h3 className="text-2xl font-bold text-gray-800 mb-8 pb-6 border-b-2 border-gray-200">Tóm Tắt Đơn Hàng</h3>

              {/* Items */}
              <div className="space-y-3 mb-6 pb-6 border-b max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between">
                    <span className="text-gray-600">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="font-semibold text-gray-800">
                      {(item.price * item.quantity)?.toLocaleString()}đ
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính</span>
                  <span>{total?.toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí giao hàng</span>
                  <span>{shippingFee?.toLocaleString()}đ</span>
                </div>
                {appliedVoucher && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 -mx-3 px-3">
                    <div className="flex justify-between text-green-700 font-semibold mb-1">
                      <span>✓ {appliedVoucher.code}</span>
                      <span>-{discountAmount?.toLocaleString()}đ</span>
                    </div>
                    {appliedVoucher.description && (
                      <p className="text-xs text-green-600">{appliedVoucher.description}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Final Total */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-semibold text-gray-800">Tổng cộng</span>
                <span className="text-2xl font-bold text-primary">{finalTotal?.toLocaleString()}đ</span>
              </div>

              <p className="text-xs text-gray-500 text-center">
                Bằng cách đặt hàng, bạn đồng ý với{' '}
                <a href="#" className="text-primary hover:underline">
                  Điều khoản dịch vụ
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
      {mapOpen && (
        <AddressMap
          isOpen={mapOpen}
          onClose={() => setMapOpen(false)}
          onSelectAddress={handleSelectAddress}
        />
      )}
    </div>
  )
}

