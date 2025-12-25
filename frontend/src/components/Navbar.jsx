import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { ShoppingCart, LogOut, User, LogIn, Menu, X, Coffee } from 'lucide-react'
import { logout } from '../redux/slices/authSlice'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const { itemCount } = useSelector((state) => state.cart)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white shadow-lg text-gray-800' 
        : 'bg-primary text-white shadow-md'
    }`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              scrolled ? 'bg-primary' : 'bg-secondary'
            } group-hover:scale-110`}>
              <Coffee className={scrolled ? 'text-white' : 'text-primary'} size={24} />
            </div>
            <div>
              <span className="text-2xl font-bold block">Food Delivery</span>
              <span className={`text-xs ${scrolled ? 'text-gray-500' : 'text-gray-200'}`}>
                Premium Quality
              </span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2">
            <Link 
              to="/" 
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/') 
                  ? scrolled 
                    ? 'bg-primary text-white' 
                    : 'bg-white/20 text-white'
                  : scrolled
                    ? 'hover:bg-gray-100'
                    : 'hover:bg-white/10'
              }`}
            >
              Trang Chủ
            </Link>
            <Link 
              to="/products" 
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/products') 
                  ? scrolled 
                    ? 'bg-primary text-white' 
                    : 'bg-white/20 text-white'
                  : scrolled
                    ? 'hover:bg-gray-100'
                    : 'hover:bg-white/10'
              }`}
            >
              Thực Đơn
            </Link>
            {isAuthenticated && user?.role === 'ADMIN' && (
              <Link 
                to="/admin" 
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  location.pathname.startsWith('/admin')
                    ? scrolled 
                      ? 'bg-primary text-white' 
                      : 'bg-white/20 text-white'
                    : scrolled
                      ? 'hover:bg-gray-100'
                      : 'hover:bg-white/10'
                }`}
              >
                Quản Lý
              </Link>
            )}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Cart */}
            <Link
              to="/cart"
              className={`relative p-2 rounded-lg transition-all hover:scale-110 ${
                scrolled ? 'hover:bg-gray-100' : 'hover:bg-white/10'
              }`}
            >
              <ShoppingCart size={24} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold animate-pulse">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link 
                  to="/profile" 
                  className={`p-2 rounded-lg transition-all hover:scale-110 ${
                    scrolled ? 'hover:bg-gray-100' : 'hover:bg-white/10'
                  }`}
                >
                  <User size={24} />
                </Link>
                <button
                  onClick={handleLogout}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                    scrolled 
                      ? 'hover:bg-gray-100' 
                      : 'hover:bg-white/10'
                  }`}
                >
                  <LogOut size={20} />
                  Đăng Xuất
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link 
                  to="/login" 
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                    scrolled 
                      ? 'hover:bg-gray-100' 
                      : 'hover:bg-white/10'
                  }`}
                >
                  <LogIn size={20} />
                  Đăng Nhập
                </Link>
                <Link
                  to="/register"
                  className={`px-6 py-2 rounded-full font-bold transition-all transform hover:scale-105 shadow-lg ${
                    scrolled
                      ? 'bg-primary text-white hover:bg-green-700'
                      : 'bg-secondary text-primary hover:bg-yellow-400'
                  }`}
                >
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-6 flex flex-col gap-3 animate-fade-in">
            <Link 
              to="/" 
              className={`px-4 py-3 rounded-lg font-semibold transition ${
                isActive('/') 
                  ? 'bg-white/20' 
                  : 'hover:bg-white/10'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Trang Chủ
            </Link>
            <Link 
              to="/products" 
              className={`px-4 py-3 rounded-lg font-semibold transition ${
                isActive('/products') 
                  ? 'bg-white/20' 
                  : 'hover:bg-white/10'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Thực Đơn
            </Link>
            <Link 
              to="/cart" 
              className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-white/10 transition"
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="flex items-center gap-2 font-semibold">
                <ShoppingCart size={20} />
                Giỏ Hàng
              </span>
              {itemCount > 0 && (
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
            {isAuthenticated && (
              <>
                {user?.role === 'ADMIN' && (
                  <Link 
                    to="/admin" 
                    className="px-4 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Quản Lý
                  </Link>
                )}
                <Link 
                  to="/profile" 
                  className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-white/10 transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User size={20} />
                  <span className="font-semibold">Hồ Sơ</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout()
                    setIsMenuOpen(false)
                  }}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-white/10 transition text-left"
                >
                  <LogOut size={20} />
                  <span className="font-semibold">Đăng Xuất</span>
                </button>
              </>
            )}
            {!isAuthenticated && (
              <div className="flex gap-3 mt-2">
                <Link 
                  to="/login" 
                  className="flex-1 bg-white/10 px-4 py-3 rounded-lg text-center font-bold hover:bg-white/20 transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Đăng Nhập
                </Link>
                <Link 
                  to="/register" 
                  className="flex-1 bg-secondary text-primary px-4 py-3 rounded-lg text-center font-bold hover:bg-yellow-400 transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
