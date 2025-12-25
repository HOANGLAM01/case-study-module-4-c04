import { useEffect } from 'react'
import { X, Sparkles, ShoppingBag, Heart, Gift, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function WelcomeModal({ userName, onClose }) {
  const navigate = useNavigate()

  useEffect(() => {
    // Auto close after 8 seconds
    const timer = setTimeout(() => {
      onClose()
    }, 8000)

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/70 backdrop-blur-md animate-fadeIn"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden animate-slideUp">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          <X size={20} className="text-gray-600" />
        </button>

        {/* Header with gradient */}
        <div className="relative bg-gradient-to-r from-primary via-green-600 to-emerald-600 p-8 pb-20">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          {/* Floating sparkles */}
          <div className="absolute top-8 left-20 animate-float">
            <Sparkles className="text-yellow-300" size={24} />
          </div>
          <div className="absolute top-12 right-32 animate-float-delayed">
            <Sparkles className="text-yellow-200" size={20} />
          </div>
          <div className="absolute bottom-12 left-32 animate-float-delayed-2">
            <Sparkles className="text-yellow-400" size={18} />
          </div>

          <div className="relative text-center text-white">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-4 animate-bounce-slow">
              <div className="text-4xl">🎉</div>
            </div>
            <h2 className="text-4xl font-bold mb-2">
              Chào Mừng Đến Với Food Delivery!
            </h2>
            <p className="text-xl text-white/90">
              Xin chào, <span className="font-bold">{userName}</span>
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 -mt-12">
          {/* Welcome Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 mb-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
              Tài khoản của bạn đã sẵn sàng! ✨
            </h3>
            <p className="text-gray-600 text-center mb-4">
              Hãy khám phá những món ăn tuyệt vời và nhận nhiều ưu đãi hấp dẫn
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Feature 1 */}
            <div className="group bg-gradient-to-br from-blue-50 to-cyan-50 p-5 rounded-xl hover:shadow-md transition-all cursor-pointer border border-blue-100">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <ShoppingBag className="text-white" size={24} />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Đặt Món Dễ Dàng</h4>
              <p className="text-sm text-gray-600">Hàng trăm món ăn ngon đang chờ bạn</p>
            </div>

            {/* Feature 2 */}
            <div className="group bg-gradient-to-br from-pink-50 to-rose-50 p-5 rounded-xl hover:shadow-md transition-all cursor-pointer border border-pink-100">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Heart className="text-white" size={24} />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Yêu Thích</h4>
              <p className="text-sm text-gray-600">Lưu món ăn bạn thích để đặt nhanh</p>
            </div>

            {/* Feature 3 */}
            <div className="group bg-gradient-to-br from-yellow-50 to-orange-50 p-5 rounded-xl hover:shadow-md transition-all cursor-pointer border border-yellow-100">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Gift className="text-white" size={24} />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Voucher Giảm Giá</h4>
              <p className="text-sm text-gray-600">Nhận ưu đãi hấp dẫn mỗi ngày</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => {
                navigate('/products')
                onClose()
              }}
              className="flex-1 bg-gradient-to-r from-primary to-green-600 text-white py-4 rounded-xl font-bold hover:shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <TrendingUp size={20} />
              Khám Phá Ngay
            </button>
            <button
              onClick={onClose}
              className="px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
            >
              Để Sau
            </button>
          </div>

          {/* Auto close indicator */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-400 flex items-center justify-center gap-2">
              <span className="inline-block w-2 h-2 bg-primary rounded-full animate-pulse"></span>
              Tự động đóng sau 8 giây
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float 3s ease-in-out infinite;
          animation-delay: 0.5s;
        }

        .animate-float-delayed-2 {
          animation: float 3s ease-in-out infinite;
          animation-delay: 1s;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

