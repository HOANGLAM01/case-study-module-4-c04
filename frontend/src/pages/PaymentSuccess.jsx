import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, ArrowLeft, Package, Receipt, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PaymentSuccess() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')
  const transId = searchParams.get('transId')
  const amount = searchParams.get('amount')
  const payType = searchParams.get('payType')
  const [countdown, setCountdown] = useState(10)

  useEffect(() => {
    // Auto redirect after 10 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          navigate('/orders')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
          {/* Success Icon */}
          <div className="mb-8">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="text-green-600" size={56} />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Thanh Toán Thành Công!
            </h1>
            <p className="text-gray-600 text-lg">
              Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi
            </p>
          </div>

          {/* Payment Details */}
          <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-6 mb-8">
            <div className="space-y-3">
              {orderId && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Mã đơn hàng:</span>
                  <span className="text-gray-800 font-bold">#{orderId}</span>
                </div>
              )}
              {transId && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Mã giao dịch MoMo:</span>
                  <span className="text-gray-800 font-bold">{transId}</span>
                </div>
              )}
              {amount && (
                <div className="flex justify-between items-center border-t pt-3">
                  <span className="text-gray-600 font-medium flex items-center gap-2">
                    <Wallet size={18} />
                    Số tiền đã thanh toán:
                  </span>
                  <span className="text-green-600 font-bold text-xl">
                    {Number(amount).toLocaleString('vi-VN')} đ
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Phương thức thanh toán:</span>
                <span className="text-gray-800 font-bold flex items-center gap-2">
                  <img 
                    src="https://developers.momo.vn/v3/assets/images/square-logo.png" 
                    alt="MoMo" 
                    className="w-6 h-6"
                  />
                  MoMo E-Wallet
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Trạng thái:</span>
                <span className="text-green-600 font-bold flex items-center gap-2">
                  <CheckCircle size={20} />
                  Thanh toán thành công
                </span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Tiếp theo là gì?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <Package className="text-primary mx-auto mb-2" size={32} />
                <p className="text-sm text-gray-700">
                  Đơn hàng của bạn đang được chuẩn bị
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <Receipt className="text-primary mx-auto mb-2" size={32} />
                <p className="text-sm text-gray-700">
                  Kiểm tra chi tiết đơn hàng trong lịch sử
                </p>
              </div>
            </div>
          </div>

          {/* Auto Redirect Info */}
          <div className="mb-8">
            <p className="text-gray-600">
              Tự động chuyển đến trang đơn hàng trong {countdown} giây...
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/orders"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
            >
              <Receipt size={24} />
              Xem Đơn Hàng
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-white text-gray-700 px-8 py-4 rounded-xl font-bold text-lg border-2 border-gray-300 hover:border-primary hover:text-primary transition-all"
            >
              <ArrowLeft size={24} />
              Về Trang Chủ
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

