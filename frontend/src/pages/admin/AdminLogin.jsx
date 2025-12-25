import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { loginSuccess, loginFailure } from '../../redux/slices/authSlice'
import { showNotification } from '../../redux/slices/uiSlice'
import { authService } from '../../services/authService'
import { Mail, Lock, Shield, AlertCircle, Loader2 } from 'lucide-react'

export default function AdminLogin() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await authService.login(formData.email, formData.password)
      
      // Check if user is admin
      if (response.user?.role !== 'ADMIN') {
        dispatch(loginFailure('Bạn không có quyền truy cập trang quản trị'))
        dispatch(showNotification({ 
          type: 'error', 
          message: 'Chỉ tài khoản Admin mới có quyền truy cập!' 
        }))
        return
      }

      dispatch(loginSuccess({ user: response.user, token: response.token }))
      dispatch(showNotification({ 
        type: 'success', 
        message: 'Đăng nhập admin thành công!' 
      }))
      navigate('/admin')
    } catch (error) {
      const errorMsg = error.error || 'Đăng nhập thất bại'
      dispatch(loginFailure(errorMsg))
      dispatch(showNotification({ type: 'error', message: errorMsg }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>

      <div className="max-w-md w-full relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-green-600 rounded-2xl shadow-2xl mb-6 animate-bounce-slow">
            <Shield className="text-white" size={40} />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Admin Portal</h1>
          <p className="text-gray-400 text-lg">Đăng nhập vào hệ thống quản trị</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
          {/* Info Box */}
          <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="text-blue-400 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-blue-200 text-sm font-semibold mb-1">Tài khoản demo:</p>
              <p className="text-blue-300 text-xs">Email: <span className="font-mono font-bold">admin@fooddelivery.com</span></p>
              <p className="text-blue-300 text-xs">Password: <span className="font-mono font-bold">admin123</span></p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-4 text-gray-400" size={20} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Nhập email admin"
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-4 text-gray-400" size={20} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-300 cursor-pointer">
                <input type="checkbox" className="mr-2 w-4 h-4" />
                <span>Ghi nhớ đăng nhập</span>
              </label>
              <a href="#" className="text-primary hover:text-green-400 font-semibold">
                Quên mật khẩu?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-green-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Đang xác thực...
                </>
              ) : (
                <>
                  <Shield size={20} />
                  Đăng Nhập Admin
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center">
            <div className="flex-1 border-t border-white/20"></div>
            <span className="px-3 text-gray-400 text-sm">hoặc</span>
            <div className="flex-1 border-t border-white/20"></div>
          </div>

          {/* Back to Home */}
          <Link
            to="/"
            className="w-full border-2 border-white/30 text-white py-3 rounded-xl font-semibold hover:bg-white/10 transition-all text-center block"
          >
            Quay về trang chủ
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-gray-400 text-sm">
          Trang dành cho{' '}
          <span className="text-primary font-bold">Quản trị viên</span> hệ thống
        </p>
      </div>
    </div>
  )
}

