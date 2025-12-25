import { useDispatch, useSelector } from 'react-redux'
import { hideNotification } from '../redux/slices/uiSlice'
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useEffect } from 'react'

export default function Notification() {
  const { notification } = useSelector((state) => state.ui)
  const dispatch = useDispatch()

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        dispatch(hideNotification())
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [notification, dispatch])

  if (!notification) return null

  const getStyles = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800'
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle size={20} />
      case 'error':
        return <AlertCircle size={20} />
      case 'warning':
        return <AlertTriangle size={20} />
      case 'info':
        return <Info size={20} />
      default:
        return null
    }
  }

  return (
    <div className="fixed top-20 right-4 max-w-md z-50 animate-in">
      <div className={`border rounded-lg p-4 flex items-center gap-3 ${getStyles()} shadow-lg`}>
        <div className="flex-shrink-0">{getIcon()}</div>
        <div className="flex-1">
          <p className="font-medium">{notification.message}</p>
        </div>
        <button
          onClick={() => dispatch(hideNotification())}
          className="flex-shrink-0 text-current hover:opacity-70"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  )
}
