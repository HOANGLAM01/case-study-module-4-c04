import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import api from '../services/api'

export default function ProductRecommendations({ productId, title = "Sản Phẩm Gợi Ý" }) {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const dispatch = useDispatch()

  useEffect(() => {
    if (productId) {
      loadRecommendations()
    }
  }, [productId])

  const loadRecommendations = async () => {
    try {
      setLoading(true)
      console.log('Loading recommendations for product:', productId)
      const response = await api.get(`/products/${productId}/recommendations`)
      console.log('Recommendations response:', response)
      console.log('Recommendations data:', response.data)
      
      // API interceptor returns response.data, which is the ApiResponse object
      // So response.data is the actual data array
      const recommendationsData = response.data || response || []
      console.log('Setting recommendations:', recommendationsData)
      setRecommendations(recommendationsData)
    } catch (error) {
      console.error('Error loading recommendations:', error)
      setRecommendations([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (product) => {
    dispatch(addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1,
      categoryName: product.categoryName
    }))
  }

  if (loading) {
    return (
      <div className="my-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-64"></div>
          ))}
        </div>
      </div>
    )
  }

  if (!recommendations || recommendations.length === 0) {
    return null
  }

  return (
    <div className="my-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        <p className="text-sm text-gray-500">{recommendations.length} sản phẩm</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {recommendations.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
          >
            <Link to={`/products/${product.id}`} className="block">
              <div className="relative h-40 overflow-hidden bg-gray-100">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image'
                  }}
                />
                {product.categoryName && (
                  <div className="absolute top-2 left-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
                    {product.categoryName}
                  </div>
                )}
              </div>
              
              <div className="p-3">
                <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-lg font-bold text-primary">
                    {product.price?.toLocaleString()}đ
                  </span>
                  
                  {product.rating && (
                    <div className="flex items-center text-xs text-yellow-500">
                      <Star size={12} className="fill-current" />
                      <span className="ml-1">{product.rating}</span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
            
            <div className="px-3 pb-3">
              <button
                onClick={() => handleAddToCart(product)}
                className="w-full bg-primary text-white py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 text-sm font-semibold"
              >
                <ShoppingCart size={16} />
                Thêm vào giỏ
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

