import { Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube, Coffee } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from '../services/api'

export default function Footer() {
  const [staticPages, setStaticPages] = useState([])

  useEffect(() => {
    loadStaticPages()
  }, [])

  const loadStaticPages = async () => {
    try {
      const response = await api.get('/static-pages/active')
      setStaticPages(response?.data || [])
    } catch (error) {
      console.error('Error loading static pages:', error)
    }
  }

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* About */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                <Coffee className="text-primary" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold">Food Delivery</h3>
                <p className="text-xs text-gray-400">Premium Quality</p>
              </div>
            </div>
            <p className="text-gray-400 leading-relaxed mb-6">
              Nền tảng đặt đồ ăn trực tuyến hàng đầu, mang đến trải nghiệm ẩm thực tuyệt vời với chất lượng phục vụ 5 sao.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-all transform hover:scale-110">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-all transform hover:scale-110">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-all transform hover:scale-110">
                <Twitter size={20} />
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-all transform hover:scale-110">
                <Youtube size={20} />
              </a>
            </div>
          </div>

          {/* Services - Dynamic Static Pages */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-secondary">Dịch Vụ</h3>
            <ul className="text-gray-400 space-y-3">
              <li>
                <Link to="/products" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  → Đặt Hàng Trực Tuyến
                </Link>
              </li>
              {staticPages.slice(0, 5).map((page) => (
                <li key={page.id}>
                  <Link 
                    to={`/page/${page.slug}`} 
                    className="hover:text-white hover:translate-x-1 inline-block transition-all"
                  >
                    → {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help - Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-secondary">Hỗ Trợ</h3>
            <ul className="text-gray-400 space-y-3">
              <li>
                <Link to="/orders" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  → Đơn Hàng Của Tôi
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  → Yêu Thích
                </Link>
              </li>
              <li>
                <Link to="/vouchers" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  → Voucher Của Tôi
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white hover:translate-x-1 inline-block transition-all">
                  → Tài Khoản
                </Link>
              </li>
              {staticPages.length > 5 && staticPages.slice(5, 6).map((page) => (
                <li key={page.id}>
                  <Link 
                    to={`/page/${page.slug}`} 
                    className="hover:text-white hover:translate-x-1 inline-block transition-all"
                  >
                    → {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-secondary">Liên Hệ</h3>
            <div className="space-y-4 text-gray-400">
              <div className="flex items-center gap-3 group">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center group-hover:bg-primary transition-all">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Hotline</p>
                  <p className="text-white font-semibold">1900 6666</p>
                </div>
              </div>
              <div className="flex items-center gap-3 group">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center group-hover:bg-primary transition-all">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-white font-semibold text-sm">support@fooddelivery.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3 group">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center group-hover:bg-primary transition-all">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Địa chỉ</p>
                  <p className="text-white font-semibold">Phú Diễn, Hà Nội</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-gray-400 text-sm">
            <p>&copy; 2025 Food Delivery Platform. All rights reserved.</p>
            <div className="flex gap-6 flex-wrap justify-center">
              {staticPages.slice(0, 4).map((page) => (
                <Link 
                  key={page.id}
                  to={`/page/${page.slug}`} 
                  className="hover:text-white transition"
                >
                  {page.title}
                </Link>
              ))}
              <Link to="/admin/login" className="hover:text-primary transition font-semibold">
                Admin
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
