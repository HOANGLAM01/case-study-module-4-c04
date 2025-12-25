import { User, Shield } from 'lucide-react'
import storage from '../utils/storage'

export default function UserIndicator() {
  const userStr = storage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : null
  const isAdmin = storage.isAdminRoute()

  if (!user) return null

  return (
    <div className="fixed top-20 right-4 z-50">
      <div className={`flex items-center gap-3 px-4 py-2 rounded-lg shadow-lg ${
        isAdmin 
          ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' 
          : 'bg-gradient-to-r from-green-600 to-green-700 text-white'
      }`}>
        {isAdmin ? (
          <Shield size={18} className="flex-shrink-0" />
        ) : (
          <User size={18} className="flex-shrink-0" />
        )}
        <div className="text-sm">
          <div className="font-bold">{user.fullName || user.email}</div>
          <div className="text-xs opacity-90">
            {isAdmin ? '👑 Admin' : '👤 Khách hàng'}
          </div>
        </div>
      </div>
    </div>
  )
}

