import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit, Trash2, Search, UtensilsCrossed, AlertCircle, Loader2, X, Save, Tag, FolderOpen } from 'lucide-react'
import api from '../../services/api'
import { getImageUrl } from '../../utils/imageHelper'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    quantity: '',
    categoryId: '',
    active: true
  })
  const [saving, setSaving] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load ALL products and categories from API
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products/filter', { params: { page: 0, size: 1000 } }), // Get all products
        api.get('/products/categories')
      ])
      
      // Handle paginated response
      const productList = productsRes?.data?.content || productsRes?.data || []
      setProducts(Array.isArray(productList) ? productList : [])
      setCategories(categoriesRes?.data || [])
      
      console.log('Admin loaded products:', productList.length)
    } catch (err) {
      console.error('Error loading products:', err)
      setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price || '',
        imageUrl: product.imageUrl || '',
        storedPath: product.imageUrl || '',
        quantity: product.quantity || '',
        categoryId: product.categoryId || '',
        active: product.active !== false
      })
      setImagePreview(product.imageUrl ? getImageUrl(product.imageUrl) : null)
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        description: '',
        price: '',
        imageUrl: '',
        storedPath: '',
        quantity: '',
        categoryId: '',
        active: true
      })
      setImagePreview(null)
    }
    setImageFile(null)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingProduct(null)
    setFormData({
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      storedPath: '',
      quantity: '',
      categoryId: '',
      active: true
    })
    setImageFile(null)
    setImagePreview(null)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Vui lòng chọn file ảnh!')
        return
      }
      if (file.size > 10 * 1024 * 1024) { // 10MB
        alert('File ảnh không được vượt quá 10MB!')
        return
      }
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên sản phẩm!')
      return
    }
    if (!formData.price || parseFloat(formData.price) < 0) {
      alert('Vui lòng nhập giá hợp lệ!')
      return
    }
    if (!formData.quantity || parseInt(formData.quantity) < 0) {
      alert('Vui lòng nhập số lượng hợp lệ!')
      return
    }
    if (!formData.categoryId) {
      alert('Vui lòng chọn danh mục!')
      return
    }

    try {
      setSaving(true)
      
      let imageUrl = formData.imageUrl || '' // Giữ imageUrl hiện tại nếu không upload mới
      let storedPath = formData.storedPath || ''
      
      // Upload image if a new file is selected
      if (imageFile) {
        setUploading(true)
        const formDataImage = new FormData()
        formDataImage.append('file', imageFile)
        
        try {
          const uploadResponse = await api.post('/upload/image', formDataImage, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          })
          console.log('Upload response:', uploadResponse)
          const uploadData = uploadResponse?.data?.data || uploadResponse?.data || uploadResponse
          imageUrl = uploadData?.fileUrl || ''
          storedPath = uploadData?.storedPath || uploadData?.fileName || storedPath
          console.log('Image uploaded, imageUrl:', imageUrl, 'storedPath:', storedPath)
        } catch (uploadErr) {
          console.error('Error uploading image:', uploadErr)
          alert('Không thể upload ảnh. Vui lòng thử lại.')
          setUploading(false)
          setSaving(false)
          return
        } finally {
          setUploading(false)
        }
      }
      
      const productData = {
        ...formData,
        imageUrl: storedPath || imageUrl,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        categoryId: parseInt(formData.categoryId)
      }
      
      console.log('Sending product data:', productData)
      
      if (editingProduct) {
        // Update existing product
        const response = await api.put(`/admin/products/${editingProduct.id}`, productData)
        console.log('Update response:', response.data)
        alert('Cập nhật sản phẩm thành công!')
      } else {
        // Create new product
        const response = await api.post('/admin/products', productData)
        console.log('Create response:', response.data)
        alert('Thêm sản phẩm thành công!')
      }
      
      handleCloseModal()
      await loadData() // Reload to get fresh data
    } catch (err) {
      console.error('Error saving product:', err)
      const errorMsg = err.response?.data?.message || 'Không thể lưu sản phẩm. Vui lòng thử lại.'
      alert(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (productId) => {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return
    
    try {
      await api.delete(`/admin/products/${productId}`)
      alert('Xóa sản phẩm thành công!')
      await loadData() // Reload to get fresh data
    } catch (err) {
      console.error('Error deleting product:', err)
      const errorMsg = err.response?.data?.message || 'Không thể xóa sản phẩm. Vui lòng thử lại.'
      alert(errorMsg)
    }
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(search.toLowerCase()) ||
      product.description?.toLowerCase().includes(search.toLowerCase())
    
    const matchesCategory = selectedCategory === null || product.categoryId === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải sản phẩm...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <AlertCircle className="text-red-500 mx-auto mb-4" size={48} />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Lỗi</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadData}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
          >
            Thử Lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Quản Lý Sản Phẩm</h1>
            <p className="text-gray-600">
              Tổng số sản phẩm: <span className="font-bold text-primary">{products.length}</span>
            </p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl hover:shadow-2xl transition-all transform hover:scale-105 flex items-center gap-3 font-bold text-lg"
          >
            <Plus size={24} />
            Thêm Sản Phẩm Mới
          </button>
        </div>

        {/* Category Filter + Voucher Management */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Tag className="text-primary" size={24} />
              Lọc Theo Danh Mục
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full font-semibold transition-all ${
                  selectedCategory === null
                    ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tất Cả
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-full font-semibold transition-all ${
                    selectedCategory === category.id
                      ? 'bg-gradient-to-r from-primary to-green-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <Link
            to="/admin/categories"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:scale-105 flex items-center gap-3 font-bold text-lg whitespace-nowrap"
          >
            <FolderOpen size={28} />
            <div className="text-left">
              <div className="text-sm opacity-90">Quản Lý</div>
              <div className="text-lg">Danh Mục</div>
            </div>
          </Link>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-lg mb-8 p-6">
          <div className="relative">
            <Search className="absolute left-5 top-4 text-gray-400" size={24} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm sản phẩm theo tên..."
              className="w-full pl-14 pr-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-lg transition-all"
            />
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <UtensilsCrossed className="text-gray-300 mx-auto mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">
              {search ? 'Không tìm thấy sản phẩm' : 'Chưa có sản phẩm'}
            </h3>
            <p className="text-gray-500">
              {search ? 'Thử tìm kiếm với từ khóa khác' : 'Thêm sản phẩm mới để bắt đầu'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2">
                <div className="bg-gradient-to-br from-primary to-green-600 h-48 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/10"></div>
                  {product.imageUrl ? (
                    <img 
                      src={getImageUrl(product.imageUrl)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'block'
                      }}
                    />
                  ) : null}
                  <UtensilsCrossed 
                    className="text-white relative z-10" 
                    size={80} 
                    strokeWidth={1.5}
                    style={{ display: product.imageUrl ? 'none' : 'block' }}
                  />
                </div>
                <div className="p-6">
                  <div className="mb-3">
                    <span className="text-xs bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 px-3 py-1 rounded-full font-semibold">
                      {product.categoryName || 'Khác'}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl mb-2 text-gray-800 line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{product.description}</p>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Giá bán</p>
                      <span className="text-2xl font-bold text-primary">{product.price?.toLocaleString()}đ</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-1">Kho</p>
                      <span className={`text-lg font-bold ${product.quantity > 20 ? 'text-green-600' : 'text-orange-600'}`}>
                        {product.quantity || 0}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleOpenModal(product)}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl hover:shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 font-semibold"
                    >
                      <Edit size={18} />
                      Sửa
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl hover:shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 font-semibold"
                    >
                      <Trash2 size={18} />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-primary to-green-600 text-white p-6 rounded-t-3xl flex justify-between items-center">
              <h2 className="text-2xl font-bold">
                {editingProduct ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-white hover:bg-white/20 rounded-full p-2 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Tên sản phẩm */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Tên Sản Phẩm <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Pizza Hải Sản..."
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  required
                />
              </div>

              {/* Mô tả */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Mô Tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả về sản phẩm..."
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none"
                />
              </div>

              {/* Giá và Số lượng */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Giá (đ) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="100000"
                    min="0"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Số Lượng <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="100"
                    min="0"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    required
                  />
                </div>
              </div>

              {/* Danh mục */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Danh Mục <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload Hình ảnh */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Hình Ảnh Sản Phẩm
                </label>
                <div className="space-y-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-green-600"
                  />
                  {imagePreview && (
                    <div className="relative w-full h-48 bg-gray-100 rounded-xl overflow-hidden">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Active */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <label htmlFor="active" className="text-sm font-bold text-gray-700">
                  Hiển thị sản phẩm
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-xl font-bold text-lg hover:bg-gray-300 transition-all"
                  disabled={saving}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-gradient-to-r from-primary to-green-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none flex items-center justify-center gap-2"
                >
                  {saving || uploading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      {uploading ? 'Đang upload ảnh...' : 'Đang lưu...'}
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      {editingProduct ? 'Cập Nhật' : 'Thêm Mới'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
