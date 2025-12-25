import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setLoading, setProducts, setCategories, setSearchFilter, setCategoryFilter } from '../redux/slices/productSlice'
import { productService } from '../services/productService'
import ProductCard from '../components/ProductCard'
import { Search, Filter, UtensilsCrossed, Sparkles, DollarSign, Flame, AlertCircle } from 'lucide-react'

export default function Products() {
  const dispatch = useDispatch()
  const { products, categories, filters, loading } = useSelector((state) => state.product)
  const [searchInput, setSearchInput] = useState('')
  const [searchTimeout, setSearchTimeout] = useState(null)
  const [priceFilter, setPriceFilter] = useState(null)
  const [sortBy, setSortBy] = useState('default') // default, price-asc, price-desc, rating
  const [filteredProducts, setFilteredProducts] = useState([])
  const [showFilterMenu, setShowFilterMenu] = useState(false)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        dispatch(setLoading(true))
        
        let productsData
        
        console.log('=== Loading products ===')
        console.log('Search keyword:', filters.searchKeyword)
        console.log('Category ID:', filters.categoryId)
        
        // If search keyword exists, use search API
        if (filters.searchKeyword && filters.searchKeyword.trim()) {
          console.log('→ Using SEARCH API with keyword:', filters.searchKeyword)
          productsData = await productService.searchProducts(filters.searchKeyword, filters.page, 100)
          console.log('Search response:', productsData)
        } else if (filters.categoryId) {
          // If category filter exists, get products by category
          console.log('→ Using CATEGORY API with categoryId:', filters.categoryId)
          productsData = await productService.getProducts(filters.categoryId, filters.page, 100)
          console.log('Category response:', productsData)
        } else {
          // Otherwise get all products
          console.log('→ Using ALL PRODUCTS API')
          productsData = await productService.getProducts(null, filters.page, 100)
          console.log('All products response:', productsData)
        }
        
        // Load categories separately
        const categoriesData = await productService.getCategories()
        dispatch(setCategories(categoriesData?.data || []))
        
        // Handle different response formats
        const productList = productsData?.data?.content || productsData?.data || []
        console.log('Final product list:', productList)
        console.log('Product count:', productList.length)
        dispatch(setProducts(productList))
        
        console.log('=== End loading ===')
      } catch (error) {
        console.error('❌ Error loading products:', error)
        dispatch(setProducts([]))
      } finally {
        dispatch(setLoading(false))
      }
    }
    loadProducts()
  }, [dispatch, filters.categoryId, filters.searchKeyword])

  // Apply price filter and sort when products, priceFilter or sortBy changes
  useEffect(() => {
    let filtered = [...products]
    
    // Apply price filter
    if (priceFilter) {
      filtered = filtered.filter((product) => {
        const price = product.price
        switch (priceFilter) {
          case 'under50k':
            return price < 50000
          case '50k-100k':
            return price >= 50000 && price < 100000
          case '100k-200k':
            return price >= 100000 && price < 200000
          case 'over200k':
            return price >= 200000
          default:
            return true
        }
      })
    }
    
    // Apply sorting
    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price)
    }
    
    setFilteredProducts(filtered)
  }, [products, priceFilter, sortBy])

  const handleSearch = (e) => {
    e.preventDefault()
    dispatch(setSearchFilter(searchInput.trim()))
  }
  
  const handleSearchInputChange = (e) => {
    const value = e.target.value
    console.log('🔍 Search input changed:', value)
    setSearchInput(value)
    
    // Clear previous timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    
    // Set new timeout for auto-search after 500ms
    const timeout = setTimeout(() => {
      console.log('⏰ Auto-search triggered with:', value.trim())
      dispatch(setSearchFilter(value.trim()))
    }, 500)
    
    setSearchTimeout(timeout)
  }
  
  const handleClearSearch = () => {
    setSearchInput('')
    dispatch(setSearchFilter(''))
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
  }

  const handleCategoryChange = (categoryId) => {
    console.log('📁 Category changed to:', categoryId)
    // Clear search when changing category
    setSearchInput('')
    dispatch(setSearchFilter(''))
    dispatch(setCategoryFilter(categoryId))
  }

  const handlePriceFilterChange = (filterValue) => {
    setPriceFilter(filterValue)
  }

  const displayProducts = filteredProducts.length > 0 || priceFilter ? filteredProducts : products

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">Thực Đơn Đa Dạng</h1>
          <p className="text-gray-600 text-lg">Khám phá hàng trăm món ăn ngon được chế biến tươi mỗi ngày</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Search */}
            <div className="md:col-span-5">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchInput}
                  onChange={handleSearchInputChange}
                  placeholder="Tìm kiếm món ăn..."
                  className="w-full pl-12 pr-10 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-base"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Xóa tìm kiếm"
                  >
                    ✕
                  </button>
                )}
              </form>
            </div>

            {/* Price Filter */}
            <div className="md:col-span-3 relative">
              <button
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className={`w-full px-4 py-3 border-2 rounded-xl flex items-center justify-between ${
                  priceFilter ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <DollarSign size={20} />
                  <span className="font-semibold">
                    {priceFilter ? (
                      priceFilter === 'under50k' ? 'Dưới 50k' :
                      priceFilter === '50k-100k' ? '50k-100k' :
                      priceFilter === '100k-200k' ? '100k-200k' :
                      'Trên 200k'
                    ) : 'Khoảng giá'}
                  </span>
                </div>
                <Filter size={18} />
              </button>
              
              {showFilterMenu && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border-2 border-gray-200 p-4 z-50">
                  <div className="space-y-2">
                    {[
                      { label: 'Tất cả giá', value: null },
                      { label: 'Dưới 50k', value: 'under50k' },
                      { label: '50k - 100k', value: '50k-100k' },
                      { label: '100k - 200k', value: '100k-200k' },
                      { label: 'Trên 200k', value: 'over200k' },
                    ].map((price) => (
                      <label key={price.value || 'all'} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                        <input
                          type="radio"
                          name="price"
                          checked={priceFilter === price.value}
                          onChange={() => {
                            handlePriceFilterChange(price.value)
                            setShowFilterMenu(false)
                          }}
                          className="w-4 h-4 text-primary focus:ring-primary"
                        />
                        <span className="text-gray-700 font-medium">{price.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sort By */}
            <div className="md:col-span-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none font-semibold text-gray-700"
              >
                <option value="default">Mặc định</option>
                <option value="price-asc">Giá: Thấp → Cao</option>
                <option value="price-desc">Giá: Cao → Thấp</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search Result Badge */}
        {filters.searchKeyword && (
          <div className="mb-6 flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-5 py-3 rounded-xl shadow-lg">
              <Search size={18} />
              <span className="font-semibold">Đang tìm kiếm:</span>
              <span className="font-bold">"{filters.searchKeyword}"</span>
              <button
                onClick={handleClearSearch}
                className="ml-2 hover:bg-white/20 rounded-full p-1 transition-colors"
                title="Xóa tìm kiếm"
              >
                ✕
              </button>
            </div>
            <div className="text-gray-600 font-medium">
              {products.length > 0 ? `Tìm thấy ${products.length} kết quả` : 'Không tìm thấy kết quả'}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-2xl sticky top-24">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-green-600 rounded-xl flex items-center justify-center">
                  <UtensilsCrossed className="text-white" size={20} />
                </div>
                Danh Mục
              </h3>

              {/* All Products */}
              <button
                onClick={() => handleCategoryChange(null)}
                className={`w-full text-left px-5 py-3 rounded-xl mb-3 transition-all font-semibold flex items-center gap-2 ${
                  !filters.categoryId
                    ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg transform scale-105'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Sparkles size={18} />
                Tất Cả Món
              </button>

              {/* Categories */}
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`w-full text-left px-5 py-3 rounded-xl mb-3 transition-all font-semibold ${
                    filters.categoryId === cat.id
                      ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
              
              {/* Active Filters */}
              {(priceFilter || sortBy !== 'default') && (
                <div className="border-t-2 border-gray-200 pt-6 mt-6">
                  <h4 className="font-bold text-gray-800 mb-4 text-lg">Bộ lọc đang áp dụng</h4>
                  <div className="space-y-2">
                    {priceFilter && (
                      <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                        <span className="text-sm text-gray-700 font-medium">
                          Giá: {
                            priceFilter === 'under50k' ? 'Dưới 50k' :
                            priceFilter === '50k-100k' ? '50k-100k' :
                            priceFilter === '100k-200k' ? '100k-200k' :
                            'Trên 200k'
                          }
                        </span>
                        <button
                          onClick={() => handlePriceFilterChange(null)}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                    {sortBy !== 'default' && (
                      <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                        <span className="text-sm text-gray-700 font-medium">
                          Sắp xếp: {
                            sortBy === 'price-asc' ? 'Giá tăng dần' :
                            'Giá giảm dần'
                          }
                        </span>
                        <button
                          onClick={() => setSortBy('default')}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-4">
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="text-gray-500 text-lg">Đang tải...</div>
              </div>
            ) : displayProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl shadow-lg">
                <AlertCircle size={80} className="text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-700 mb-3">
                  {filters.searchKeyword ? 'Không Tìm Thấy Kết Quả' : 'Không Có Sản Phẩm'}
                </h3>
                {filters.searchKeyword ? (
                  <div className="space-y-3">
                    <p className="text-gray-500 text-lg">
                      Không tìm thấy sản phẩm nào với từ khóa: <span className="font-bold text-primary">"{filters.searchKeyword}"</span>
                    </p>
                    <button
                      onClick={handleClearSearch}
                      className="mt-4 px-8 py-3 bg-gradient-to-r from-primary to-green-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"
                    >
                      Xóa Tìm Kiếm
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-500 text-lg">Danh mục này chưa có sản phẩm nào</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
