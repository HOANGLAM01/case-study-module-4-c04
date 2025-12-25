import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { removeFromCart, updateCartItemQuantity, clearCart } from '../redux/slices/cartSlice'
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, UtensilsCrossed } from 'lucide-react'
import ProductRecommendations from '../components/ProductRecommendations'

export default function Cart() {
  const dispatch = useDispatch()
  const { items, total, itemCount } = useSelector((state) => state.cart)
  const { isAuthenticated } = useSelector((state) => state.auth)

  const handleRemove = (productId) => {
    dispatch(removeFromCart(productId))
  }

  const handleUpdateQuantity = (productId, quantity) => {
    dispatch(updateCartItemQuantity({ productId, quantity }))
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-20 bg-white rounded-3xl shadow-2xl">
            <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center">
              <ShoppingCart size={64} className="text-gray-400" />
            </div>
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Giỏ Hàng Trống</h2>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              Hãy khám phá thực đơn và thêm những món ngon vào giỏ hàng nhé!
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-xl transition-all transform hover:scale-105"
            >
              Khám Phá Thực Đơn <ArrowRight size={22} />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Giỏ Hàng Của Bạn</h1>
          <p className="text-gray-600">Bạn có {itemCount} sản phẩm trong giỏ hàng</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.productId || item.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all">
                <div className="flex gap-6">
                  {/* Image */}
                  <div className="w-24 h-24 bg-gradient-to-br from-primary/10 to-green-100 rounded-2xl overflow-hidden flex-shrink-0">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="text-primary" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 15v4c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg></div>'
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <UtensilsCrossed className="text-primary" size={40} />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-gray-800 mb-2">{item.name}</h3>
                    {item.categoryName && (
                      <p className="text-sm text-gray-500 mb-1">{item.categoryName}</p>
                    )}
                    <p className="text-primary font-bold text-lg mb-4">{item.price?.toLocaleString()}đ / món</p>

                    {/* Quantity Control */}
                    <div className="flex items-center gap-3">
                      <span className="text-gray-600 font-medium">Số lượng:</span>
                      <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId || item.id, item.quantity - 1)}
                          className="px-4 py-2 hover:bg-gray-100 transition"
                        >
                          <Minus size={18} className="text-gray-600" />
                        </button>
                        <span className="px-6 py-2 font-bold text-lg border-x-2 border-gray-200">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId || item.id, item.quantity + 1)}
                          className="px-4 py-2 hover:bg-gray-100 transition"
                        >
                          <Plus size={18} className="text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Price & Remove */}
                  <div className="text-right flex flex-col justify-between">
                    <p className="text-2xl font-bold text-primary">
                      {(item.price * item.quantity)?.toLocaleString()}đ
                    </p>
                    <button
                      onClick={() => handleRemove(item.productId || item.id)}
                      className="flex items-center gap-2 text-red-500 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-xl transition-all font-semibold"
                    >
                      <Trash2 size={20} />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Continue Shopping */}
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-primary mt-6 hover:text-green-700 font-semibold text-lg"
            >
              ← Tiếp tục khám phá thực đơn
            </Link>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-2xl p-8 sticky top-24">
              <h3 className="text-2xl font-bold text-gray-800 mb-8">Tóm Tắt Đơn Hàng</h3>

              {/* Items Count */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600 text-lg">
                  <span>Tạm tính ({itemCount} món)</span>
                  <span className="font-semibold">{total?.toLocaleString()}đ</span>
                </div>

                {/* Shipping */}
                <div className="flex justify-between text-gray-600 text-lg">
                  <span>Phí giao hàng</span>
                  <span className="font-semibold text-green-600">Miễn phí</span>
                </div>

                {/* Discount */}
                <div className="flex justify-between text-gray-600 text-lg pb-6 border-b-2 border-gray-200">
                  <span>Giảm giá</span>
                  <span className="font-semibold">-0đ</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center mb-8 bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl">
                <span className="text-xl font-bold text-gray-800">Tổng cộng</span>
                <span className="text-3xl font-bold text-primary">{total?.toLocaleString()}đ</span>
              </div>

              {/* Checkout Button */}
              <Link
                to={isAuthenticated ? '/checkout' : '/login'}
                className="w-full bg-gradient-to-r from-primary to-green-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all transform hover:scale-105 text-center block mb-4"
              >
                {isAuthenticated ? '🛒 Tiến Hành Thanh Toán' : '🔐 Đăng Nhập Để Thanh Toán'}
              </Link>

              {/* Clear Cart */}
              <button
                onClick={() => dispatch(clearCart())}
                className="w-full border-2 border-gray-300 py-3 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 transition-all"
              >
                Xóa Tất Cả
              </button>
            </div>
          </div>
        </div>
        
        {/* Product Recommendations - Show based on first item in cart */}
        {items.length > 0 && (items[0]?.id || items[0]?.productId) && (
          <div className="mt-12">
            <ProductRecommendations 
              productId={items[0]?.productId || items[0]?.id} 
              title="Có Thể Bạn Cũng Thích"
            />
          </div>
        )}
      </div>
    </div>
  )
}
