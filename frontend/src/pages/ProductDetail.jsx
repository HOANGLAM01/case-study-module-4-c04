import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import { showNotification } from '../redux/slices/uiSlice'
import { productService } from '../services/productService'
import api from '../services/api'
import { 
  Star, ShoppingCart, Flame, ArrowLeft, UtensilsCrossed, 
  Heart, Minus, Plus, Package, Clock, CheckCircle2, 
  TrendingUp, Users, Award, Loader2, AlertCircle, Share2,
  Facebook, Twitter, Link as LinkIcon, MessageSquare
} from 'lucide-react'
import { getImageUrl } from '../utils/imageHelper'
import ProductRecommendations from '../components/ProductRecommendations'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selectedToppings, setSelectedToppings] = useState([])
  const [isFavorite, setIsFavorite] = useState(false)
  const [activeTab, setActiveTab] = useState('description')
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewSummary, setReviewSummary] = useState(null)
  const [reviewsLoading, setReviewsLoading] = useState(false)

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await productService.getProductById(id)
        console.log('Product response:', response)
        // API interceptor already unwraps response.data, so response is ApiResponse object
        const productData = response?.data || response
        setProduct(productData)
        console.log('Product loaded:', productData)
        
        // Check if product is in favorites
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
        const isProductFavorite = favorites.some(fav => fav.id === productData.id)
        setIsFavorite(isProductFavorite)
      } catch (error) {
        console.error('Error loading product:', error)
      } finally {
        setLoading(false)
      }
    }
    
    const loadReviews = async () => {
      try {
        setReviewsLoading(true)
        const [reviewsRes, summaryRes] = await Promise.all([
          api.get(`/reviews/product/${id}/all`),
          api.get(`/reviews/product/${id}/summary`)
        ])
        console.log('Reviews API response:', reviewsRes)
        console.log('Summary API response:', summaryRes)
        
        // API interceptor returns response.data which is ApiResponse
        // So we need to access .data property to get the actual data
        const reviewsList = reviewsRes?.data || []
        const summaryData = summaryRes?.data || null
        
        console.log('Processed reviews:', reviewsList)
        console.log('Processed summary:', summaryData)
        
        setReviews(reviewsList)
        setReviewSummary(summaryData)
      } catch (error) {
        console.error('Error loading reviews:', error)
      } finally {
        setReviewsLoading(false)
      }
    }
    
    loadProduct()
    loadReviews()
  }, [id])

  const toggleTopping = (toppingId) => {
    setSelectedToppings(prev => 
      prev.includes(toppingId) 
        ? prev.filter(id => id !== toppingId)
        : [...prev, toppingId]
    )
  }

  const getTotalPrice = () => {
    if (!product) return 0
    const basePrice = product.price * quantity
    const toppingsPrice = selectedToppings.reduce((total, toppingId) => {
      const topping = product.toppings?.find(t => t.id === toppingId)
      return total + (topping?.price || 0) * quantity
    }, 0)
    return basePrice + toppingsPrice
  }

  const handleAddToCart = () => {
    if (!product) return
    
    const selectedToppingsList = selectedToppings.map(toppingId => {
      const topping = product.toppings?.find(t => t.id === toppingId)
      return {
        id: topping.id,
        name: topping.name,
        price: topping.price
      }
    })

    dispatch(
      addToCart({
        productId: product.id,
        name: product.name,
        price: getTotalPrice() / quantity,
        quantity,
        toppings: selectedToppingsList,
        imageUrl: product.imageUrl
      }),
    )
    dispatch(
      showNotification({
        type: 'success',
        message: `${product.name} đã được thêm vào giỏ hàng`,
      }),
    )
  }

  const handleToggleFavorite = async () => {
    if (!product) return
    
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
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!'
      dispatch(showNotification({
        type: 'error',
        message: errorMsg
      }))
    }
  }

  const handleShare = (platform) => {
    const url = window.location.href
    const text = `Check out ${product?.name} on Food Delivery!`
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      copy: url
    }

    if (platform === 'copy') {
      navigator.clipboard.writeText(url)
      dispatch(showNotification({ type: 'success', message: 'Đã sao chép link!' }))
    } else {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400')
    }
    setShowShareMenu(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={64} />
          <p className="text-xl text-gray-600 font-medium">Đang tải sản phẩm...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-md">
          <AlertCircle className="text-red-500 mx-auto mb-6" size={64} />
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Không tìm thấy sản phẩm</h2>
          <p className="text-gray-600 mb-8">Sản phẩm này có thể đã bị xóa hoặc không tồn tại.</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl font-bold hover:shadow-2xl transition-all transform hover:scale-105"
          >
            Quay lại trang sản phẩm
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-primary transition-colors font-medium group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Quay lại sản phẩm
          </button>
          
          {/* Share Button */}
          <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="p-3 rounded-xl bg-white shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-gray-700 hover:text-primary"
            >
              <Share2 size={20} />
              <span className="hidden sm:inline text-sm font-medium">Chia sẻ</span>
            </button>
            
            {showShareMenu && (
              <div className="absolute right-0 top-14 bg-white rounded-xl shadow-2xl p-4 z-50 min-w-[200px]">
                <button
                  onClick={() => handleShare('facebook')}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors text-left"
                >
                  <Facebook size={20} className="text-blue-600" />
                  <span className="text-gray-700">Facebook</span>
                </button>
                <button
                  onClick={() => handleShare('twitter')}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-sky-50 rounded-lg transition-colors text-left"
                >
                  <Twitter size={20} className="text-sky-500" />
                  <span className="text-gray-700">Twitter</span>
                </button>
                <button
                  onClick={() => handleShare('copy')}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                >
                  <LinkIcon size={20} className="text-gray-600" />
                  <span className="text-gray-700">Sao chép link</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
          {/* Image Section */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="relative aspect-square">
              {product.imageUrl ? (
                <img 
                  src={getImageUrl(product.imageUrl)}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/10 to-green-100 flex items-center justify-center">
                  <UtensilsCrossed className="text-primary" size={120} strokeWidth={1.5} />
                </div>
              )}
              
              {/* Favorite Button */}
              <button
                onClick={handleToggleFavorite}
                className={`absolute top-6 right-6 w-14 h-14 rounded-full backdrop-blur-md flex items-center justify-center transition-all transform hover:scale-110 shadow-lg ${
                  isFavorite 
                    ? 'bg-red-500 text-white' 
                    : 'bg-white/90 text-gray-600 hover:text-red-500'
                }`}
              >
                <Heart size={24} className={isFavorite ? 'fill-current' : ''} />
              </button>

              {/* Stock Badge */}
              {product.quantity > 0 ? (
                <div className="absolute top-6 left-6 bg-green-500 text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                  <CheckCircle2 size={18} />
                  <span className="font-semibold text-sm">Còn hàng</span>
                </div>
              ) : (
                <div className="absolute top-6 left-6 bg-red-500 text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                  <AlertCircle size={18} />
                  <span className="font-semibold text-sm">Hết hàng</span>
                </div>
              )}
            </div>
            
            {/* Product Info */}
            <div className="grid grid-cols-2 divide-x divide-gray-200 bg-gray-50">
              <div className="p-4 text-center">
                <Package className="text-primary mx-auto mb-2" size={24} />
                <p className="text-xs text-gray-600 mb-1">Tình trạng</p>
                <p className="text-lg font-bold text-gray-800">
                  {product.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
                </p>
              </div>
              <div className="p-4 text-center">
                <CheckCircle2 className="text-green-600 mx-auto mb-2" size={24} />
                <p className="text-xs text-gray-600 mb-1">Danh mục</p>
                <p className="text-lg font-bold text-gray-800">{product.categoryName || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            {/* Category Badge */}
            <div className="inline-block mb-4">
              <span className="px-4 py-2 bg-gradient-to-r from-primary/10 to-green-100 text-primary font-semibold rounded-full text-sm">
                {product.categoryName || 'Món ăn'}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-6">{product.name}</h1>

            {/* Stock Status */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              {product.quantity > 0 ? (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 size={20} />
                  <span className="font-semibold">Còn {product.quantity} sản phẩm</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <AlertCircle size={20} />
                  <span className="font-semibold">Sản phẩm đã hết hàng</span>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="mb-8">
              <div className="flex items-baseline gap-3">
                <p className="text-5xl font-bold bg-gradient-to-r from-primary to-green-600 bg-clip-text text-transparent">
                  {getTotalPrice().toLocaleString()}đ
                </p>
                {selectedToppings.length > 0 && (
                  <p className="text-sm text-gray-500">
                    (Bao gồm topping)
                  </p>
                )}
              </div>
              {product.quantity > 0 && product.quantity < 20 && (
                <p className="text-orange-600 font-medium mt-2 flex items-center gap-2">
                  <Package size={16} />
                  Chỉ còn {product.quantity} sản phẩm
                </p>
              )}
            </div>

            {/* Description Preview */}
            {product.description && (
              <div className="mb-8 p-4 bg-gray-50 rounded-xl">
                <p className="text-gray-700 leading-relaxed line-clamp-3">
                  {product.description}
                </p>
              </div>
            )}

            {/* Toppings */}
            {product.toppings && product.toppings.length > 0 && (
              <div className="mb-8">
                <h3 className="font-bold text-xl text-gray-800 mb-4 flex items-center gap-2">
                  <UtensilsCrossed size={20} className="text-primary" />
                  Tuỳ chỉnh món ăn
                </h3>
                <div className="space-y-3">
                  {product.toppings.map((topping) => (
                    <label 
                      key={topping.id} 
                      className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        selectedToppings.includes(topping.id)
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={selectedToppings.includes(topping.id)}
                        onChange={() => toggleTopping(topping.id)}
                        className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="flex-1 font-medium text-gray-800">{topping.name}</span>
                      <span className="text-primary font-bold">+{topping.price?.toLocaleString()}đ</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-8">
              <label className="block text-gray-800 font-bold mb-4">Số lượng</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-4 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                    disabled={quantity <= 1}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="px-8 py-3 font-bold text-xl text-gray-800 min-w-[80px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-4 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                    disabled={product.quantity > 0 && quantity >= product.quantity}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                {product.quantity > 0 && (
                  <span className="text-gray-600">
                    Còn lại: <span className="font-bold text-gray-800">{product.quantity}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={product.quantity === 0}
              className="w-full bg-gradient-to-r from-primary to-green-600 text-white py-6 rounded-2xl font-bold text-xl hover:shadow-2xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mb-4"
            >
              <ShoppingCart size={26} />
              {product.quantity === 0 ? 'Hết hàng' : 'Thêm Vào Giỏ Hàng'}
            </button>

            {/* Security Info */}
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="p-3 bg-gray-50 rounded-lg">
                <CheckCircle2 className="text-green-600 mx-auto mb-1" size={20} />
                <p className="text-gray-600 font-medium">Đảm bảo chất lượng</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <Package className="text-blue-600 mx-auto mb-1" size={20} />
                <p className="text-gray-600 font-medium">Đóng gói cẩn thận</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <Clock className="text-orange-600 mx-auto mb-1" size={20} />
                <p className="text-gray-600 font-medium">Giao hàng nhanh</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <MessageSquare className="text-primary" size={28} />
            Đánh giá sản phẩm
          </h2>

          {reviewsLoading ? (
            <div className="text-center py-8">
              <Loader2 className="animate-spin text-primary mx-auto mb-4" size={32} />
              <p className="text-gray-600">Đang tải đánh giá...</p>
            </div>
          ) : (
            <>
              {/* Review Summary */}
              {reviewSummary && reviewSummary.totalReviews > 0 ? (
                <div className="mb-8 p-6 bg-gradient-to-br from-primary/5 to-green-50 rounded-xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Average Rating */}
                    <div className="text-center">
                      <div className="text-5xl font-bold text-primary mb-2">
                        {reviewSummary.averageRating?.toFixed(1) || '0.0'}
                      </div>
                      <div className="flex justify-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={24}
                            className={star <= Math.round(reviewSummary.averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                          />
                        ))}
                      </div>
                      <p className="text-gray-600 font-medium">{reviewSummary.totalReviews} đánh giá</p>
                    </div>

                    {/* Rating Breakdown */}
                    <div className="space-y-2">
                      {[
                        { stars: 5, count: reviewSummary.fiveStarCount },
                        { stars: 4, count: reviewSummary.fourStarCount },
                        { stars: 3, count: reviewSummary.threeStarCount },
                        { stars: 2, count: reviewSummary.twoStarCount },
                        { stars: 1, count: reviewSummary.oneStarCount },
                      ].map((rating) => {
                        const percentage = reviewSummary.totalReviews > 0 
                          ? (rating.count / reviewSummary.totalReviews) * 100 
                          : 0
                        return (
                          <div key={rating.stars} className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-700 w-12">{rating.stars} sao</span>
                            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-yellow-400 h-full transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600 w-12 text-right">{rating.count}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-xl mb-8">
                  <MessageSquare size={48} className="text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-700 mb-2">Chưa có đánh giá</h3>
                  <p className="text-gray-500">Hãy là người đầu tiên đánh giá sản phẩm này!</p>
                </div>
              )}

              {/* Reviews List */}
              {reviews.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    Các đánh giá từ khách hàng
                  </h3>
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-200 pb-4 last:border-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-gray-800">{review.userName}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={14}
                                  className={star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700 mt-2">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Description Section */}
        {product.description && (
          <div className="bg-white rounded-3xl shadow-2xl p-8 mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <UtensilsCrossed className="text-primary" size={28} />
              Mô tả sản phẩm
            </h2>

            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed text-lg">
                {product.description}
              </p>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              <div className="p-6 bg-gradient-to-br from-primary/5 to-green-50 rounded-xl">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Package size={20} className="text-primary" />
                  Thông tin sản phẩm
                </h4>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>100% nguyên liệu tươi ngon</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>Chế biến theo quy trình vệ sinh an toàn thực phẩm</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>Đóng gói kín, giữ nhiệt tốt</span>
                  </li>
                </ul>
              </div>
              
              <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Clock size={20} className="text-blue-600" />
                  Thông tin giao hàng
                </h4>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>Giao hàng nhanh chóng</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>Kiểm tra hàng trước khi thanh toán</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>Đổi trả trong 24h nếu có vấn đề</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
        
        {/* Product Recommendations */}
        {product && (
          <div className="mt-12">
            <ProductRecommendations 
              productId={product.id} 
              title="Sản Phẩm Liên Quan & Bổ Sung"
            />
          </div>
        )}
      </div>
    </div>
  )
}
