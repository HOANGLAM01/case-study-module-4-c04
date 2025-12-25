import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import { showNotification } from '../redux/slices/uiSlice'
import { Star, ShoppingCart, Flame, Heart } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getImageUrl } from '../utils/imageHelper'
import api from '../services/api'

export default function ProductCard({ product }) {
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [rating, setRating] = useState(null)

  useEffect(() => {
    checkFavoriteStatus()
    fetchRating()
  }, [product.id, isAuthenticated])

  const checkFavoriteStatus = async () => {
    if (!isAuthenticated) {
      setIsFavorite(false)
      return
    }
    
    try {
      const response = await api.get(`/favorites/check/${product.id}`)
      const isFav = response?.data?.data || false
      setIsFavorite(isFav)
    } catch (error) {
      console.error('Error checking favorite status:', error)
      setIsFavorite(false)
    }
  }

  const fetchRating = async () => {
    try {
      const response = await api.get(`/reviews/product/${product.id}/summary`)
      const summary = response?.data || null
      if (summary && summary.totalReviews > 0) {
        setRating({
          average: summary.averageRating,
          count: summary.totalReviews
        })
      }
    } catch (error) {
      console.error('Error fetching rating:', error)
    }
  }

  const handleAddToCart = async (e) => {
    e.preventDefault()
    setIsAdding(true)
    
    dispatch(
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
      }),
    )
    dispatch(
      showNotification({
        type: 'success',
        message: `${product.name} đã được thêm vào giỏ hàng`,
      }),
    )
    
    setTimeout(() => setIsAdding(false), 600)
  }

  const handleToggleFavorite = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      dispatch(showNotification({
        type: 'error',
        message: 'Vui lòng đăng nhập để sử dụng tính năng yêu thích!'
      }))
      return
    }
    
    try {
      if (isFavorite) {
        // Remove from favorites
        await api.delete(`/favorites/${product.id}`)
        setIsFavorite(false)
        dispatch(showNotification({
          type: 'success',
          message: `Đã xóa ${product.name} khỏi yêu thích`
        }))
      } else {
        // Add to favorites
        await api.post(`/favorites/${product.id}`)
        setIsFavorite(true)
        dispatch(showNotification({
          type: 'success',
          message: `Đã thêm ${product.name} vào yêu thích ❤️`
        }))
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      dispatch(showNotification({
        type: 'error',
        message: 'Có lỗi xảy ra, vui lòng thử lại!'
      }))
    }
  }

  const getSpicyEmoji = (level) => {
    const emojis = ['🟢', '🟡', '🟠', '🔴', '🟣']
    return emojis[Math.min(level, 4)] || '🟢'
  }

  return (
    <Link to={`/products/${product.id}`}>
      <div className="group bg-white rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 h-full flex flex-col transform hover:-translate-y-2 border border-gray-100">
        {/* Image */}
        <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 h-56 flex items-center justify-center text-6xl overflow-hidden">
          {product.imageUrl ? (
            <img 
              src={getImageUrl(product.imageUrl)}
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
            />
          ) : (
            <span className="group-hover:scale-110 transition-transform duration-500">🍜</span>
          )}
          
          {/* Favorite Button */}
          <button
            onClick={handleToggleFavorite}
            className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm transition-all transform hover:scale-110 ${
              isFavorite 
                ? 'bg-red-500 text-white' 
                : 'bg-white/80 text-gray-600 hover:text-red-500'
            }`}
          >
            <Heart size={20} className={isFavorite ? 'fill-current' : ''} />
          </button>

          {/* Badge */}
          {product.spicyLevel > 0 && (
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
              <Flame size={14} className="text-orange-500" />
              <span className="text-xs font-bold">{getSpicyEmoji(product.spicyLevel)}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col">
          <h3 className="font-bold text-xl mb-2 line-clamp-2 text-gray-800 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <p className="text-gray-600 text-sm line-clamp-2 mb-3 flex-1 leading-relaxed">
            {product.description || 'Món ăn ngon được chế biến từ nguyên liệu tươi ngon'}
          </p>

          {/* Rating */}
          {rating && (
            <div className="flex items-center gap-1 mb-3">
              <div className="flex items-center">
                <Star size={16} className="fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-gray-800 ml-1">{rating.average.toFixed(1)}</span>
              </div>
              <span className="text-sm text-gray-500">({rating.count} đánh giá)</span>
            </div>
          )}

          {/* Price and Button */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500 mb-1">Giá chỉ từ</p>
              <span className="text-2xl font-bold text-primary">
                {product.price?.toLocaleString()}đ
              </span>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isAdding}
              className={`bg-primary text-white p-3 rounded-xl hover:bg-green-700 transition-all transform hover:scale-110 shadow-lg hover:shadow-xl ${
                isAdding ? 'scale-90 opacity-70' : ''
              }`}
              title="Thêm vào giỏ hàng"
            >
              <ShoppingCart size={22} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}
