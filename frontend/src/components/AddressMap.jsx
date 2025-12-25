import { useEffect, useRef, useState } from 'react'
import { MapPin, X, Search, Loader2 } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import shippingService from '../services/shippingService'

// Fix Leaflet default marker icon issue with Vite
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

L.Marker.prototype.options.icon = DefaultIcon

// Restaurant marker icon (red)
let RestaurantIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

export default function AddressMap({ isOpen, onClose, onSelectAddress }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const markerRef = useRef(null)
  const restaurantMarkerRef = useRef(null)
  const [searchInput, setSearchInput] = useState('')
  const [shippingInfo, setShippingInfo] = useState(null)
  const [calculating, setCalculating] = useState(false)

  useEffect(() => {
    if (!isOpen || !mapRef.current) return

    // Initialize map - center on Hà Nội
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView([21.0533, 105.7695], 13)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(mapInstance.current)

      // Add restaurant marker (41A Phú Diễn)
      loadRestaurantLocation()

      // Click to select address
      mapInstance.current.on('click', (e) => {
        const { lat, lng } = e.latlng
        updateMarkerAndAddress(lat, lng)
      })
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.invalidateSize()
      }
    }
  }, [isOpen])

  const loadRestaurantLocation = async () => {
    try {
      const response = await shippingService.getRestaurantLocation()
      const { lat, lng, address } = response
      
      // Add restaurant marker
      if (!restaurantMarkerRef.current && mapInstance.current) {
        restaurantMarkerRef.current = L.marker([lat, lng], { icon: RestaurantIcon })
          .addTo(mapInstance.current)
          .bindPopup(`<b>Nhà hàng</b><br/>${address}`)
      }
    } catch (error) {
      console.error('Error loading restaurant location:', error)
    }
  }

  const updateMarkerAndAddress = async (lat, lng) => {
    try {
      // Remove old marker
      if (markerRef.current) {
        mapInstance.current.removeLayer(markerRef.current)
      }

      // Add new marker
      markerRef.current = L.marker([lat, lng]).addTo(mapInstance.current)
      mapInstance.current.setView([lat, lng], 15)

      // Calculate shipping fee
      setCalculating(true)
      try {
        const shippingResponse = await shippingService.calculateShippingFee(lat, lng)
        setShippingInfo(shippingResponse)
      } catch (error) {
        console.error('Error calculating shipping:', error)
        setShippingInfo(null)
      } finally {
        setCalculating(false)
      }

      // Get address from OpenStreetMap Nominatim API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      )
      const data = await response.json()
      
      if (data && data.display_name) {
        document.getElementById('address-input').value = data.display_name
        setSearchInput(data.display_name)
      } else {
        const fallbackAddress = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        document.getElementById('address-input').value = fallbackAddress
        setSearchInput(fallbackAddress)
      }
    } catch (error) {
      console.error('Error getting address:', error)
      const fallbackAddress = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      document.getElementById('address-input').value = fallbackAddress
      setSearchInput(fallbackAddress)
    }
  }

  const handleSearch = async () => {
    if (!searchInput.trim()) return

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchInput)}&viewbox=105.7,20.85,105.95,21.2&bounded=1`
      )
      const results = await response.json()

      if (results.length > 0) {
        const { lat, lon, display_name } = results[0]
        document.getElementById('address-input').value = display_name
        setSearchInput(display_name)
        updateMarkerAndAddress(parseFloat(lat), parseFloat(lon))
      } else {
        alert('Không tìm thấy địa chỉ. Vui lòng thử lại.')
      }
    } catch (error) {
      console.error('Error searching address:', error)
      alert('Lỗi khi tìm kiếm. Vui lòng thử lại.')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleSelectAddress = () => {
    const address = document.getElementById('address-input').value
    if (address.trim() && markerRef.current) {
      const { lat, lng } = markerRef.current.getLatLng()
      onSelectAddress({
        address: address.trim(),
        lat,
        lng,
        shippingInfo
      })
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-green-600 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <MapPin size={28} />
            Chọn Địa Chỉ Giao Hàng
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-all"
          >
            <X size={24} />
          </button>
        </div>

        {/* Map Container */}
        <div className="flex-1 flex flex-col">
          {/* Shipping Info */}
          {shippingInfo && (
            <div className="p-4 bg-blue-50 border-b border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Khoảng cách: <span className="font-semibold text-gray-900">{shippingInfo.distanceKm} km</span></p>
                  <p className="text-sm text-gray-600">Phí giao hàng: <span className="font-semibold text-primary">{shippingInfo.shippingFee?.toLocaleString()}đ</span></p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{shippingInfo.distanceRange}</p>
                  <p className="text-xs text-gray-500">Thời gian: {shippingInfo.estimatedTime}</p>
                </div>
              </div>
            </div>
          )}

          {calculating && (
            <div className="p-4 bg-yellow-50 border-b border-yellow-200 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-yellow-600" />
              <span className="text-sm text-yellow-700">Đang tính phí giao hàng...</span>
            </div>
          )}

          {/* Search Section */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex gap-2 mb-3">
              <input
                id="address-input"
                type="text"
                placeholder="Nhập địa chỉ hoặc click trên bản đồ..."
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button
                onClick={handleSearch}
                className="bg-primary text-white px-4 py-3 rounded-xl hover:bg-green-700 transition-all flex items-center gap-2"
              >
                <Search size={20} />
                Tìm
              </button>
            </div>
            <p className="text-xs text-gray-600">💡 Gợi ý: Nhập địa chỉ hoặc click trực tiếp trên bản đồ để chọn vị trí (Hà Nội)</p>
          </div>

          {/* Map */}
          <div ref={mapRef} className="flex-1 w-full" style={{ minHeight: '400px' }} />

          {/* Action Buttons */}
          <div className="p-4 bg-gray-50 border-t border-gray-200 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-400 transition-all"
            >
              Hủy
            </button>
            <button
              onClick={handleSelectAddress}
              className="flex-1 bg-gradient-to-r from-primary to-green-600 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all"
            >
              Xác Nhận Địa Chỉ
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
