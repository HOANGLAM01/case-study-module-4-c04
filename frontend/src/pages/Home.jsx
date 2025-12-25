import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setLoading, setProducts, setCombos, setCategories } from '../redux/slices/productSlice'
import { productService } from '../services/productService'
import ProductCard from '../components/ProductCard'
import WelcomeModal from '../components/WelcomeModal'
import { ChevronRight, Star, Clock, Truck, Shield, Coffee, UtensilsCrossed, Sparkles, Award, Zap, Heart } from 'lucide-react'

export default function Home() {
  const dispatch = useDispatch()
  const { products, combos, categories } = useSelector((state) => state.product)
  const [showWelcome, setShowWelcome] = useState(false)
  const [newUserName, setNewUserName] = useState('')

  useEffect(() => {
    // Check if this is a new user
    const isNewUser = sessionStorage.getItem('isNewUser')
    const userName = sessionStorage.getItem('newUserName')
    
    if (isNewUser === 'true' && userName) {
      setNewUserName(userName)
      setShowWelcome(true)
      // Clear flags
      sessionStorage.removeItem('isNewUser')
      sessionStorage.removeItem('newUserName')
    }

    const loadData = async () => {
      try {
        dispatch(setLoading(true))
        const [categoriesData, productsData, combosData] = await Promise.all([
          productService.getCategories(),
          productService.getProducts(null, 0, 8),
          productService.getCombos(0, 4),
        ])
        
        // Handle categories
        dispatch(setCategories(categoriesData?.data || []))
        
        // Handle products - check if it's paginated response or array
        const productList = productsData?.data?.content || productsData?.data || []
        dispatch(setProducts(Array.isArray(productList) ? productList : []))
        
        // Handle combos
        dispatch(setCombos(combosData?.data || []))
        
        console.log('Home loaded:', { categories: categoriesData?.data, products: productList, combos: combosData?.data })
      } catch (error) {
        console.error('Error loading home data:', error)
        // Set empty arrays on error
        dispatch(setCategories([]))
        dispatch(setProducts([]))
        dispatch(setCombos([]))
      } finally {
        dispatch(setLoading(false))
      }
    }
    loadData()
  }, [dispatch])

  const features = [
    {
      icon: Clock,
      title: 'Giao Hàng Nhanh',
      description: 'Giao trong 30 phút hoặc miễn phí',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: Star,
      title: 'Chất Lượng Đảm Bảo',
      description: 'Nguyên liệu tươi ngon mỗi ngày',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Shield,
      title: 'An Toàn Vệ Sinh',
      description: 'Đạt chuẩn ATTP 5 sao',
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: Truck,
      title: 'Miễn Phí Ship',
      description: 'Đơn hàng từ 100.000đ',
      color: 'from-purple-500 to-pink-500'
    }
  ]

  return (
    <>
      {/* Welcome Modal for New Users */}
      {showWelcome && (
        <WelcomeModal 
          userName={newUserName} 
          onClose={() => setShowWelcome(false)}
        />
      )}
      
      <div className="min-h-screen bg-white">
        {/* Hero Section - Starbucks Style */}
        <div className="relative bg-gradient-to-br from-primary via-green-700 to-emerald-900 text-white overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white opacity-5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 py-20 lg:py-32 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <Sparkles size={18} className="text-secondary" />
                <span className="text-sm font-semibold">Ưu đãi đặc biệt hôm nay</span>
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                Hương Vị
                <span className="block text-secondary">Tuyệt Vời</span>
                Mỗi Ngày
              </h1>
              
              <p className="text-xl lg:text-2xl text-gray-100 leading-relaxed">
                Khám phá thế giới ẩm thực phong phú với những món ăn được chế biến từ nguyên liệu tươi ngon nhất
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/products"
                  className="group inline-flex items-center justify-center gap-2 bg-secondary text-primary px-8 py-4 rounded-full font-bold text-lg hover:bg-yellow-400 transition-all transform hover:scale-105 shadow-xl"
                >
                  Đặt Hàng Ngay
                  <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all border-2 border-white/30"
                >
                  Xem Thực Đơn
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8">
                <div className="text-center">
                  <Heart className="text-secondary mx-auto mb-2" size={32} />
                  <div className="text-4xl font-bold text-secondary">1000+</div>
                  <div className="text-sm text-gray-200 mt-1">Khách Hàng</div>
                </div>
                <div className="text-center">
                  <UtensilsCrossed className="text-secondary mx-auto mb-2" size={32} />
                  <div className="text-4xl font-bold text-secondary">50+</div>
                  <div className="text-sm text-gray-200 mt-1">Món Ăn</div>
                </div>
                <div className="text-center">
                  <Award className="text-secondary mx-auto mb-2" size={32} />
                  <div className="text-4xl font-bold text-secondary">4.9</div>
                  <div className="text-sm text-gray-200 mt-1">Đánh Giá</div>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative lg:block hidden">
              <div className="relative z-10 bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
                <div className="aspect-square bg-gradient-to-br from-secondary to-yellow-600 rounded-2xl flex items-center justify-center transform hover:rotate-3 transition-transform">
                  <UtensilsCrossed className="text-primary" size={200} strokeWidth={1.5} />
                </div>
                {/* Floating Cards */}
                <div className="absolute -top-6 -right-6 bg-white text-primary px-6 py-3 rounded-2xl shadow-xl transform rotate-3">
                  <div className="flex items-center gap-2">
                    <Coffee size={24} />
                    <span className="font-bold">Đồ Uống</span>
                  </div>
                </div>
                <div className="absolute -bottom-6 -left-6 bg-secondary text-primary px-6 py-3 rounded-2xl shadow-xl transform -rotate-3">
                  <div className="flex items-center gap-2">
                    <UtensilsCrossed size={24} />
                    <span className="font-bold">Món Ngon</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-accent">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div 
                  key={index} 
                  className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 group"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white" size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-4">Khám Phá Danh Mục</h2>
            <p className="text-xl text-gray-600">Chọn món yêu thích của bạn</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="group bg-white p-6 rounded-2xl text-center hover:shadow-2xl transition-all transform hover:-translate-y-2 border-2 border-gray-100"
              >
                <div className="mb-3 group-hover:scale-125 transition-transform flex justify-center">
                  {cat.name === 'Món Chính' && <UtensilsCrossed className="text-primary" size={48} />}
                  {cat.name === 'Đồ Uống' && <Coffee className="text-primary" size={48} />}
                  {cat.name === 'Toppings & Sides' && <Zap className="text-primary" size={48} />}
                </div>
                <p className="font-bold text-gray-800 group-hover:text-primary transition-colors">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Featured Combos */}
      {combos.length > 0 && (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 py-20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-4">Combo Ưu Đãi</h2>
              <p className="text-xl text-gray-600">Tiết kiệm hơn khi mua combo</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {combos.map((combo) => (
                <div key={combo.id} className="group bg-white rounded-2xl overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2">
                  <div className="bg-gradient-to-br from-yellow-400 via-orange-400 to-red-400 h-40 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Award className="text-white" size={80} strokeWidth={1.5} />
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-xl mb-3 text-gray-800">{combo.name}</h3>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-500 line-through">{combo.totalPrice?.toLocaleString()}đ</p>
                        <p className="text-2xl font-bold text-primary">
                          {combo.discountPrice?.toLocaleString()}đ
                        </p>
                      </div>
                      <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition-all transform hover:scale-105">
                        Thêm
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Products */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-4">Món Ăn Nổi Bật</h2>
          <p className="text-xl text-gray-600">Được yêu thích nhất tại cửa hàng</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.isArray(products) && products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-4 text-center py-12">
              <UtensilsCrossed className="mx-auto mb-4 text-gray-300" size={64} />
              <p className="text-xl text-gray-500">Đang tải sản phẩm...</p>
            </div>
          )}
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative bg-gradient-to-r from-primary via-green-600 to-emerald-700 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full"></div>
          <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-white rounded-full"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-5xl lg:text-6xl font-bold mb-6">Sẵn Sàng Đặt Hàng?</h2>
          <p className="text-2xl mb-10 text-gray-100">
            Đăng ký ngay hôm nay và nhận <span className="text-secondary font-bold">giảm 20%</span> cho đơn đầu tiên
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-secondary text-primary px-10 py-5 rounded-full font-bold text-xl hover:bg-yellow-400 transition-all transform hover:scale-105 shadow-2xl"
            >
              Đăng Ký Miễn Phí
              <ChevronRight size={24} />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm text-white px-10 py-5 rounded-full font-bold text-xl hover:bg-white/20 transition-all border-2 border-white/30"
            >
              Xem Thực Đơn
            </Link>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
