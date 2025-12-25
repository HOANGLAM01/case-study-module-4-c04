"""
Cấu hình cho Korean Food Delivery Chatbot
Tích hợp với Spring Boot backend và React frontend
"""

# Frontend configuration (React + Vite)
FRONTEND_URL = 'http://localhost:5173'

# Backend API configuration (Spring Boot)
BACKEND_API_URL = 'http://localhost:8080'

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'food_delivery',
    'port': 3306
}

# API endpoints
API_ENDPOINTS = {
    'products': f'{BACKEND_API_URL}/api/v1/products',
    'categories': f'{BACKEND_API_URL}/api/v1/products/categories',
    'orders': f'{BACKEND_API_URL}/api/v1/orders',
    'vouchers': f'{BACKEND_API_URL}/api/v1/vouchers',
}

# Store information - Korean Food Delivery
STORE_INFO = {
    'name': 'Korean Food Delivery',
    'address': 'Hà Nội, Việt Nam',
    'phone': '1900-xxxx',
    'email': 'support@koreanfood.vn',
    'hours': 'Thứ 2 - Chủ nhật (10:00 - 23:00)',
    'specialty': 'Đồ ăn Hàn Quốc',
}

# Chatbot configuration
CHATBOT_CONFIG = {
    'model': 'deepseek/deepseek-chat',
    'temperature': 0.3,  # Giảm từ 0.7 xuống 0.3 để bot ít sáng tạo, tuân thủ hướng dẫn nghiêm ngặt hơn
    'max_tokens': 1500,
    'language': 'vi',
}

# Backward compatibility (giữ tên cũ)
LARAVEL_APP_URL = BACKEND_API_URL
LARAVEL_DB_CONFIG = DB_CONFIG

