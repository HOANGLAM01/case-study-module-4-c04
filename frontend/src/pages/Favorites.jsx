import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Loader2, AlertCircle, ShoppingCart, Star, ChevronRight } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import { showNotification } from '../redux/slices/uiSlice'
import { getImageUrl } from '../utils/imageHelper'
import api from '../services/api'

const unwrapData = (payload) => {
  if (!payload || typeof payload !== 'object') return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return unwrapData(payload.data)
  }
  return payload
}

export default function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const dispatch = useDispatch()

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load favorites from backend API
      const response = await api.get('/favorites')
      const favoritesData = unwrapData(response)
      
      setFavorites(Array.isArray(favoritesData) ? favoritesData : [])
    } catch (err) {
      console.error('Error loading favorites:', err)
      setError('Không thể tải danh sách yêu thích. Vui lòng đăng nhập lại.')
      setFavorites([])
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = async (productId) => {
    try {
      await api.delete(`/favorites/${productId}`)
      
      const updatedFavorites = favorites.filter(item => item.id !== productId)
      setFavorites(updatedFavorites)
      
      dispatch(showNotification({ type: 'success', message: 'Đã xóa khỏi yêu thích!' }))
    } catch (err) {
      console.error('Error removing favorite:', err)
      dispatch(showNotification({ type: 'error', message: 'Không thể xóa khỏi yêu thích!' }))
    }
  }

  const handleAddToCart = (product) => {
    dispatch(addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1
    }))
    dispatch(showNotification({ type: 'success', message: `Đã thêm ${product.name} vào giỏ hàng!` }))
  }

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '0đ'
    const numeric = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(numeric)) return '0đ'
    return `${numeric.toLocaleString('vi-VN')}đ`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
            <Heart size={80} className="text-gray-300 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-gray-800 mb-4">Chưa có món yêu thích</h1>
            <p className="text-gray-600 text-lg mb-8">
              Hãy thêm những món ăn yêu thích của bạn để dễ dàng tìm lại sau này!
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
            >
              Khám Phá Thực Đơn
              <ChevronRight size={22} />
            </Link>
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
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Heart size={32} className="text-white" fill="white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Món Yêu Thích</h1>
              <p className="text-gray-600 mt-1">
                Bạn có <span className="font-bold text-primary">{favorites.length}</span> món yêu thích
              </p>
            </div>
          </div>
        </div>

        {/* Favorites Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2 group"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={getImageUrl(product.imageUrl)}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=No+Image'
                  }}
                />
                <button
                  onClick={() => handleRemoveFavorite(product.id)}
                  className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-50 transition-all"
                  title="Xóa khỏi yêu thích"
                >
                  <Heart size={20} className="text-red-500" fill="currentColor" />
                </button>
                {product.discount && (
                  <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    -{product.discount}%
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-5">
                <Link to={`/products/${product.id}`}>
                  <h3 className="text-lg font-bold text-gray-800 mb-2 hover:text-primary transition-colors line-clamp-2">
                    {product.name}
                  </h3>
                </Link>
                
                {product.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                )}

                {/* Rating */}
                <div className="flex items-center gap-1 mb-3">
                  <Star size={16} className="text-yellow-400" fill="currentColor" />
                  <span className="text-sm font-semibold text-gray-700">4.5</span>
                  <span className="text-sm text-gray-500">(100+)</span>
                </div>

                {/* Price & Action */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(product.price)}</p>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="bg-gradient-to-r from-primary to-green-600 text-white p-3 rounded-xl hover:shadow-lg transition-all transform hover:scale-110"
                    title="Thêm vào giỏ hàng"
                  >
                    <ShoppingCart size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Continue Shopping */}
        <div className="text-center mt-12">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-primary hover:text-green-700 font-semibold text-lg"
          >
            ← Tiếp tục khám phá
          </Link>
        </div>
      </div>
    </div>
  )
}

