import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Search, FolderOpen, X, Save, Loader2, AlertCircle } from 'lucide-react'
import api from '../../services/api'
import { getImageUrl } from '../../utils/imageHelper'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    imageUrl: '',
    storedPath: '',
    active: true
  })
  const [saving, setSaving] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/products/categories')
      const categoryList = response?.data?.data || response?.data || []
      setCategories(Array.isArray(categoryList) ? categoryList : [])
      console.log('Loaded categories:', categoryList.length)
    } catch (err) {
      console.error('Error loading categories:', err)
      setError('Không thể tải danh sách danh mục. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (category = null) => {
    console.log('Opening modal for:', category ? 'Edit' : 'New')
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name,
        description: category.description || '',
        imageUrl: category.imageUrl || '',
        storedPath: category.imageUrl || '',
        active: category.active !== false
      })
      setImagePreview(category.imageUrl ? getImageUrl(category.imageUrl) : null)
    } else {
      setEditingCategory(null)
      setFormData({
        name: '',
        description: '',
        imageUrl: '',
        storedPath: '',
        active: true
      })
      setImagePreview(null)
    }
    setImageFile(null)
    setShowModal(true)
    console.log('Modal state set to:', true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingCategory(null)
    setFormData({ name: '', description: '', imageUrl: '', storedPath: '', active: true })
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
      alert('Vui lòng nhập tên danh mục!')
      return
    }

    try {
      setSaving(true)
      
      let imageUrl = formData.imageUrl || ''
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
      
      const categoryData = {
        ...formData,
        imageUrl: storedPath || imageUrl
      }
      
      console.log('Sending category data:', categoryData)
      
      if (editingCategory) {
        // Update existing category
        const response = await api.put(`/admin/categories/${editingCategory.id}`, categoryData)
        console.log('Update response:', response.data)
        alert('Cập nhật danh mục thành công!')
      } else {
        // Create new category
        const response = await api.post('/admin/categories', categoryData)
        console.log('Create response:', response.data)
        alert('Thêm danh mục thành công!')
      }
      
      handleCloseModal()
      await loadCategories() // Reload to get fresh data
    } catch (err) {
      console.error('Error saving category:', err)
      const errorMsg = err.response?.data?.message || 'Không thể lưu danh mục. Vui lòng thử lại.'
      alert(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (categoryId) => {
    if (!confirm('Bạn có chắc muốn xóa danh mục này? Tất cả sản phẩm trong danh mục sẽ bị ảnh hưởng!')) return
    
    try {
      await api.delete(`/admin/categories/${categoryId}`)
      console.log('Delete success for category:', categoryId)
      alert('Xóa danh mục thành công!')
      await loadCategories() // Reload to get fresh data
    } catch (err) {
      console.error('Error deleting category:', err)
      const errorMsg = err.response?.data?.message || 'Không thể xóa danh mục. Có thể danh mục đang có sản phẩm.'
      alert(errorMsg)
    }
  }

  const filteredCategories = categories.filter(category =>
    category.name?.toLowerCase().includes(search.toLowerCase()) ||
    category.description?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mx-auto mb-4" size={48} />
          <p className="text-xl text-gray-600">Đang tải danh mục...</p>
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
            onClick={loadCategories}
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Quản Lý Danh Mục</h1>
            <p className="text-gray-600">
              Tổng số danh mục: <span className="font-bold text-primary">{categories.length}</span>
            </p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl hover:shadow-2xl transition-all transform hover:scale-105 flex items-center gap-3 font-bold text-lg"
          >
            <Plus size={24} />
            Thêm Danh Mục Mới
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-lg mb-8 p-6">
          <div className="relative">
            <Search className="absolute left-5 top-4 text-gray-400" size={24} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm danh mục..."
              className="w-full pl-14 pr-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-lg transition-all"
            />
          </div>
        </div>

        {/* Categories Grid */}
        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <FolderOpen className="text-gray-300 mx-auto mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">
              {search ? 'Không tìm thấy danh mục' : 'Chưa có danh mục'}
            </h3>
            <p className="text-gray-500">
              {search ? 'Thử tìm kiếm với từ khóa khác' : 'Thêm danh mục mới để bắt đầu'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCategories.map((category) => (
              <div key={category.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 h-32 flex items-center justify-center relative">
                  <FolderOpen className="text-white" size={60} strokeWidth={1.5} />
                  {!category.active && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                      Ẩn
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-xl mb-2 text-gray-800 line-clamp-1">{category.name}</h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[40px]">
                    {category.description || 'Chưa có mô tả'}
                  </p>
                  
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleOpenModal(category)}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl hover:shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 font-semibold"
                    >
                      <Edit size={18} />
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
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
                {editingCategory ? 'Sửa Danh Mục' : 'Thêm Danh Mục Mới'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-white hover:bg-white/20 rounded-full p-2 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Tên danh mục */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Tên Danh Mục <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Món Ý, Món Nhật..."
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
                  placeholder="Mô tả về danh mục..."
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none"
                />
              </div>

              {/* Upload Hình ảnh */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Hình Ảnh Danh Mục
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
                  Hiển thị danh mục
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
                      {editingCategory ? 'Cập Nhật' : 'Thêm Mới'}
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

