# Korean Food Delivery Chatbot - Hướng dẫn cài đặt

Chatbot AI cho hệ thống giao đồ ăn Hàn Quốc, sử dụng RAG (Retrieval-Augmented Generation) với FAISS và OpenRouter AI.

## Cấu hình Backend và Frontend

```python
# Backend API (Spring Boot)
BACKEND_API_URL = 'http://localhost:8080'

# Frontend (React + Vite)
FRONTEND_URL = 'http://localhost:5173'

# Database (MySQL)
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'food_delivery',
    'port': 3306
}
```

## Tính năng chính

- **Tìm kiếm món Hàn Quốc thông minh**: Tìm kiếm từ DB thực (Kimchi Jjigae, Bulgogi, Bibimbap, v.v.)
- **Lọc theo metadata**: Lọc món ăn theo giá, độ cay, danh mục, tình trạng còn hàng
- **Tư vấn món Hàn Quốc**: AI gợi ý món ăn phù hợp với khẩu vị (cay/không cay)
- **Hỗ trợ đặt hàng**: Hướng dẫn quy trình đặt hàng và thanh toán (COD, MoMo)
- **Giải thích món ăn**: Giới thiệu các món ăn truyền thống Hàn Quốc
- **Quản lý session**: Lưu trữ lịch sử hội thoại cho mỗi người dùng
- **Streaming response**: Trả lời từng phần để trải nghiệm mượt mà
- **Thông tin chính sách**: Chính sách giao hàng, thanh toán, bảo mật

## 🚀 Cài đặt và chạy

### 1. Cài đặt dependencies

```bash
cd chatbot
pip install -r requirements.txt
```

### 2. Thiết lập dữ liệu

```bash
python setup_food_delivery_data.py
```

Script này sẽ:
- Index các file text (chính sách, thông tin cửa hàng)
- Tạo FAISS vector store
- Test tìm kiếm cơ bản

### 3. Chạy chatbot

```bash
python app.py
```

Chatbot sẽ chạy trên `http://localhost:5000`

## 🎯 Các loại câu hỏi được hỗ trợ

### 1. Tìm kiếm món ăn (`product_query`)
- "Có món phở nào không?"
- "Tìm món ăn Việt Nam"
- "Pizza giá bao nhiêu?"

### 2. Đặt hàng (`buy_intent`)
- "Đặt 2 phần phở bò"
- "Mua pizza margherita size lớn"
- "Cho tôi 1 phần cơm tấm"

### 3. Danh mục (`category_query`)
- "Có những loại món ăn nào?"
- "Danh sách nhà hàng"
- "Thực đơn hôm nay"

### 4. Thông tin chung (`general_query`)
- "Chính sách giao hàng"
- "Thanh toán COD"
- "Giờ làm việc"

## 🎨 Frontend Integration

Chatbot đã được tích hợp vào React frontend:

```jsx
// Trong Layout.jsx
import Chatbot from './components/Chatbot'

export default function Layout() {
  return (
    <div>
      {/* Other components */}
      <Chatbot />
    </div>
  )
}
```

### Tính năng UI

- **Floating button**: Nút chat ở góc phải màn hình
- **Real-time streaming**: Hiển thị câu trả lời theo thời gian thực
- **Session management**: Tự động tạo và quản lý session
- **Responsive design**: Tương thích mobile và desktop
- **HTML rendering**: Hỗ trợ hiển thị link và hình ảnh

## 📁 Cấu trúc file

```
chatbot/
├── app.py                      # Flask app chính
├── config.py                   # Cấu hình OpenAI và models
├── app_config.py              # Cấu hình API và database
├── rag_utils.py               # RAG utilities cho tìm kiếm
├── intent_classification.py   # Phân loại ý định người dùng
├── setup_faiss.py            # Script tạo FAISS index
├── setup_food_delivery_data.py # Script setup dữ liệu
├── ultils.py                 # Utilities (JWT, encryption)
├── requirements.txt          # Python dependencies
├── text1.txt                 # Chính sách bảo mật
├── text2.txt                 # Chính sách thanh toán
├── text3.txt                 # Chính sách giao hàng
├── text4.txt                 # Thông tin cửa hàng
└── README.md                 # Tài liệu này
```

## 🔍 Tìm kiếm và RAG

Chatbot sử dụng RAG (Retrieval-Augmented Generation) với:

- **FAISS vector store**: Lưu trữ embeddings của text
- **Sentence Transformers**: Model `all-MiniLM-L6-v2` cho embedding
- **Metadata filtering**: Lọc kết quả theo danh mục, giá, rating
- **Context enhancement**: Tạo context chi tiết từ metadata

## 🧠 AI Models

- **LLM**: `deepseek/deepseek-chat` qua OpenRouter
- **Embedding**: `all-MiniLM-L6-v2` cho text
- **Intent Classification**: Custom prompt với DeepSeek

## 🚨 Troubleshooting

### Lỗi thường gặp

1. **OpenAI client not available**
   - Kiểm tra API key trong `config.py`
   - Đảm bảo kết nối internet

2. **Vector store not found**
   - Chạy `python setup_food_delivery_data.py`
   - Kiểm tra file `faiss_index.index` và `chunks_with_metadata.pkl`

3. **CORS errors**
   - Kiểm tra cấu hình trong `app_config.py`
   - Đảm bảo frontend và backend chạy đúng port

### Debug mode

```bash
# Chạy với debug
export FLASK_DEBUG=1
python app.py
```

## 📊 Monitoring

### Health check

```bash
curl http://localhost:5000/health
```

### Session stats

```bash
curl http://localhost:5000/sessions
```

## 🔄 Cập nhật dữ liệu

Để cập nhật dữ liệu mới:

1. Sửa các file text (`text1.txt`, `text2.txt`, etc.)
2. Chạy lại setup:
   ```bash
   python setup_food_delivery_data.py
   ```
3. Restart chatbot:
   ```bash
   python app.py
   ```

## 📝 Ghi chú

- Chatbot hỗ trợ tiếng Việt
- Session timeout: 30 phút
- Max query length: 2000 ký tự
- Cache: In-memory cho câu trả lời
- Streaming: Real-time response với Server-Sent Events

## 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.
