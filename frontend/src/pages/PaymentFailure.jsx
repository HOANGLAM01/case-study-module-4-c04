import { useNavigate, useSearchParams } from 'react-router-dom'
import { XCircle, ArrowLeft, RotateCcw, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PaymentFailure() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')
  const message = searchParams.get('message')
  const resultCode = searchParams.get('resultCode')

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
          {/* Failure Icon */}
          <div className="mb-8">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="text-red-600" size={56} />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Thanh Toán Thất Bại
            </h1>
            <p className="text-gray-600 text-lg">
              Rất tiếc, giao dịch của bạn không thành công
            </p>
          </div>

          {/* Error Details */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-6 mb-8">
            <div className="space-y-3">
              {orderId && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Mã đơn hàng:</span>
                  <span className="text-gray-800 font-bold">#{orderId}</span>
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
                <span className="text-red-600 font-bold flex items-center gap-2">
                  <XCircle size={20} />
                  Thanh toán thất bại
                </span>
              </div>
              {resultCode && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Mã lỗi:</span>
                  <span className="text-red-600 font-bold">{resultCode}</span>
                </div>
              )}
              {message && (
                <div className="pt-3 border-t border-red-200">
                  <div className="flex items-start gap-2 bg-white p-3 rounded-lg">
                    <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Lý do thất bại:</p>
                      <p className="text-sm text-gray-600">{decodeURIComponent(message)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Reason & Suggestions */}
          <div className="mb-8 text-left">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Có thể do các nguyên nhân sau:
            </h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <span>Số dư tài khoản không đủ</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <span>Bạn đã hủy giao dịch</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <span>Thông tin thanh toán không chính xác</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <span>Lỗi kết nối mạng</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/checkout')}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
            >
              <RotateCcw size={24} />
              Thử Lại
            </button>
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

