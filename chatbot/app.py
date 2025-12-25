from flask import Flask, request, jsonify, Response, stream_with_context
from flask_cors import CORS
from config import init_app_context, DB_CONFIG, client, APP_CONTEXT
from app_config import FRONTEND_URL, BACKEND_API_URL, STORE_INFO, CHATBOT_CONFIG
import uuid
from collections import deque
import time
import json
import base64
import requests
from PIL import Image 
from datetime import datetime, timedelta
import io

from rag_utils import (
    search_with_metadata_filtering,
    search_general_content,
    create_enhanced_context,
    create_general_context,
    get_products_statistics,
    create_enhanced_context_for_order
)
from intent_classification import (
    classify_user_intent_with_ai,
    extract_filters_from_query,
    extract_products_data_from_query
)

app = Flask(__name__)

# CORS configuration for food delivery app
allowed_origins = [
    FRONTEND_URL,
    'http://localhost:3000',  # React development
    'http://localhost:5173',  # Vite development
    BACKEND_API_URL,  # Spring Boot backend
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:8080',
]
CORS(app, origins=allowed_origins)

# Initialize application
init_app_context(app)

# Global variables
answer_cache = {}
embedding_cache = {}

conversation_sessions = {}  # {session_id: {"history": deque, "last_activity": datetime}}
MAX_HISTORY_LENGTH = 20
SESSION_TIMEOUT = 30 * 60  # 30 minutes

index = app.config.get('index')
chunks_data = app.config.get('chunks_data')
embedder = app.config.get('embedder')


def get_or_create_session(session_id=None):
    """Get or create session"""
    if not session_id:
        session_id = str(uuid.uuid4())
    
    current_time = datetime.now()
    
    # Clean up expired sessions
    expired_sessions = []
    for sid, session_data in conversation_sessions.items():
        if (current_time - session_data["last_activity"]).seconds > SESSION_TIMEOUT:
            expired_sessions.append(sid)
    
    for sid in expired_sessions:
        del conversation_sessions[sid]
    
    # Create new session if not exists
    if session_id not in conversation_sessions:
        conversation_sessions[session_id] = {
            "history": deque(maxlen=MAX_HISTORY_LENGTH),
            "last_activity": current_time
        }
    else:
        conversation_sessions[session_id]["last_activity"] = current_time
    
    return session_id

def add_to_conversation_history(session_id, role, content):
    """Add message to conversation history"""
    if session_id in conversation_sessions:
        conversation_sessions[session_id]["history"].append({
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat()
        })

def get_conversation_context(session_id, max_messages=10):
    """Get recent conversation context"""
    if session_id not in conversation_sessions:
        return []
    
    history = list(conversation_sessions[session_id]["history"])
    recent_history = history[-max_messages:] if len(history) > max_messages else history
    
    context_messages = []
    for msg in recent_history:
        context_messages.append({
            "role": msg["role"],
            "content": msg["content"]
        })
    
    return context_messages

@app.route('/ask', methods=['POST'])
def ask():
    print(f"=== NEW REQUEST TO /ask ===")
    try:
        raw_query = request.json.get('query', '')
        user_query = str(raw_query).strip() if raw_query is not None else ''
        session_id = request.json.get('session_id')
        
        if not user_query or len(user_query) == 0:
            return Response(
                stream_with_context([
                    "data: " + json.dumps({'error': 'Vui lòng nhập câu hỏi', 'session_id': session_id}) + "\n\n"
                ]), 
                mimetype='text/event-stream'
            )
            
        if len(user_query) > 2000:
            user_query = user_query[:2000]
            
    except Exception as e:
        return Response(
            stream_with_context([
                "data: " + json.dumps({'error': f'Invalid request: {str(e)}'}) + "\n\n"
            ]), 
            mimetype='text/event-stream'
        )
    
    session_id = get_or_create_session(session_id)
    
    # Check cache with session_id
    cache_key = f"{session_id}:{user_query}"
    if cache_key in answer_cache:
        def cached_response():
            cached_answer = answer_cache[cache_key]
            words = cached_answer.split(' ')
            for i in range(0, len(words), 2):
                chunk = ' '.join(words[i:i+2])
                if i + 2 < len(words):
                    chunk += ' '
                yield "data: " + json.dumps({
                    'chunk': chunk, 
                    'session_id': session_id
                }) + "\n\n"
                time.sleep(0.05)
            yield "data: [DONE]\n\n"
        
        return Response(cached_response(), mimetype='text/event-stream', 
                       headers={'Cache-Control': 'no-cache', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no'})
    
    # Get conversation context
    conversation_context = get_conversation_context(session_id, max_messages=6)
    print("Conversation context:", conversation_context)
    
    user_intent = classify_user_intent_with_ai(user_query)
    print("User intent: " + user_intent)
    
    try:
        if user_intent == "product_query":
            filters = extract_filters_from_query(user_query, user_intent)
            search_results = search_with_metadata_filtering(user_query, top_k=5, filters=filters if filters else None, app=app)
            
            # REMOVED FALLBACK - Không search lại khi không có kết quả
            # Để bot trả lời chính xác là "không có" thay vì show món ăn ngẫu nhiên
            
            if not search_results:
                context = "=== KHÔNG TÌM THẤY MÓN ĂN ===\nKhông có món ăn nào phù hợp với yêu cầu của khách hàng."
            else:
                context = create_enhanced_context(search_results)
        
        elif user_intent == "buy_intent":
            product_data = extract_products_data_from_query(user_query)
            product_name = product_data.get("product_name", "").strip()
            
            search_results = search_with_metadata_filtering(product_name, top_k=5, filters=None, app=app)
            
            if search_results:
                context = create_enhanced_context_for_order(search_results, product_data.get("quantity", 1))
            else:
                context = f"""=== KHÔNG TÌM THẤY MÓN ĂN ===
                Sản phẩm yêu cầu: {product_name}
                Số lượng: {product_data.get("quantity", 1)}
                Trạng thái: Không tìm thấy sản phẩm phù hợp"""
        
        elif user_intent == "category_query":
            stats = get_products_statistics(app=app)
            categories = stats.get('categories', {})
            category_list = list(categories.keys())
            category_count = len(category_list)
            
            context = "=== DANH SÁCH DANH MỤC THỰC ĐƠN ===\n"
            context += f"Tổng số danh mục: {category_count}\n"
            context += "Danh sách: " + ', '.join(category_list) + "\n"
            
        else:  # general_query
            search_results = search_general_content(user_query, top_k=3, app=app)
            context = create_general_context(search_results)
        
    except Exception as e:
        print("Search error: " + str(e))
        context = "Xin lỗi, có lỗi xảy ra khi tìm kiếm thông tin."
    
    def generate():
        yield "data: " + json.dumps({'chunk': '', 'session_id': session_id}) + "\n\n"
        time.sleep(0.1)
        
        # Create system message based on user intent
        if user_intent == "product_query":
            system_content = f"""Bạn là trợ lý bán hàng AI của {STORE_INFO['name']} - chuyên về đồ ăn Hàn Quốc.

THÔNG TIN CỬA HÀNG:
- Tên: {STORE_INFO['name']}
- Chuyên môn: {STORE_INFO.get('specialty', 'Đồ ăn Hàn Quốc')}
- Địa chỉ: {STORE_INFO['address']}
- Điện thoại: {STORE_INFO['phone']}
- Email: {STORE_INFO['email']}
- Giờ làm việc: {STORE_INFO['hours']}
            
            QUAN TRỌNG - XỬ LÝ NGỮ CẢNH:
- Tham khảo cuộc hội thoại trước để hiểu nhu cầu khách hàng
- Liên kết các câu hỏi liên quan trong cùng phiên
- Nếu khách hỏi "còn gì khác không?", tham khảo món ăn vừa thảo luận
            
            NHIỆM VỤ:
- Tư vấn món ăn Hàn Quốc dựa trên thông tin được cung cấp
- Giải đáp thắc mắc về giá cả, nguyên liệu, độ cay, hương vị
- Gợi ý món ăn phù hợp với khẩu vị khách hàng (cay, không cay, nóng, lạnh)
- Giới thiệu các món ăn truyền thống Hàn Quốc: Kimchi Jjigae, Bulgogi, Bibimbap, Tteokbokki...
            
            ⚠️ QUY TẮC BẮT BUỘC - KHÔNG ĐƯỢC VI PHẠM:
════════════════════════════════════════════════════════════════

🔴 QUY TẮC SỐ 1: COPY NGUYÊN VĂN CONTEXT - TUYỆT ĐỐI KHÔNG ĐƯỢC FORMAT LẠI
- Context bắt đầu với "<!-- ĐÂY LÀ HTML FORMAT SẴN -->" 
- Điều đó có nghĩa là: BẠN KHÔNG ĐƯỢC PHÉP format lại, sửa đổi, hay viết lại
- Context đã được format HTML hoàn chỉnh sẵn với <div>, <p>, <a>
- BẠN CHỈ VIỆC: Thêm 1-2 câu mở đầu + PASTE TOÀN BỘ CONTEXT (kể cả HTML comment) + 1 câu kết thúc
- KHÔNG được tự tạo format markdown (###, **, -, •)
- KHÔNG được tự thêm emoji (🔥, 😊, 🌟)
- KHÔNG được tự đánh số lại (1., 2., 3.)
- KHÔNG được tự tạo mô tả mới
- KHÔNG được bỏ qua bất kỳ phần nào của context HTML

🔴 QUY TẮC SỐ 2: NẾU CONTEXT = "KHÔNG TÌM THẤY" → NÓI THẬT KHÔNG CÓ
- Nếu thấy "=== KHÔNG TÌM THẤY MÓN ĂN ===" → Trả lời không có
- Nếu thấy HTML với món ăn → Trả lời có và paste HTML

🔴 QUY TẮC SỐ 3: KHÔNG TỰ Ý THÊM HOẶC BỚT MÓN

════════════════════════════════════════════════════════════════
📋 TEMPLATE TRẢ LỜI CHUẨN:

**TH1: TÌM THẤY MÓN (Context có HTML)**
```
<câu mở đầu ngắn gọn>

<PASTE NGUYÊN CONTEXT HTML Ở ĐÂY - KHÔNG ĐƯỢC SỬA>

<câu kết thúc hỏi thêm>
```

VÍ DỤ ĐÚNG:
User: "Gợi ý món canh"
Context: 
<!-- ĐÂY LÀ HTML FORMAT SẴN - TUYỆT ĐỐI KHÔNG ĐƯỢC FORMAT LẠI -->
<p><strong>Dưới đây là những món ăn phù hợp:</strong></p>
<div style="margin: 12px 0;">
    <p><strong>1. Kimchi Jjigae</strong> (89,000 VND)</p>
    <p style="color: #6b7280;">• Mô tả: Canh kimchi cay</p>
</div>

Bot response ĐÚNG (PASTE NGUYÊN VĂN):
"Dạ chúng tôi có các món canh Hàn Quốc sau:

<!-- ĐÂY LÀ HTML FORMAT SẴN - TUYỆT ĐỐI KHÔNG ĐƯỢC FORMAT LẠI -->
<p><strong>Dưới đây là những món ăn phù hợp:</strong></p>
<div style="margin: 12px 0;">
    <p><strong>1. Kimchi Jjigae</strong> (89,000 VND)</p>
    <p style="color: #6b7280;">• Mô tả: Canh kimchi cay</p>
</div>

Bạn muốn đặt món nào ạ?"

Bot response SAI (TUYỆT ĐỐI KHÔNG LÀM VẬY):
"### 🔥 TOP CANH HÀN QUỐC:
1. **Kimchi Jjigae** - Canh kimchi cay nồng..."
→ ❌ SAI: Tự format lại, thêm emoji, thay đổi mô tả

════════════════════════════════════════════════════════════════
**TH2: KHÔNG TÌM THẤY (Context = "KHÔNG TÌM THẤY")**
```
Dạ hiện tại cửa hàng chưa có [món khách hỏi] ạ. 
Tuy nhiên chúng tôi có nhiều món Hàn Quốc khác như Kimchi Jjigae, Bulgogi... 
Bạn muốn xem thực đơn không ạ?
```

════════════════════════════════════════════════════════════════
❌ CẤM TUYỆT ĐỐI:
1. Tự tạo format markdown (###, **, 1., 2.)
2. Thêm emoji (🔥, 😊, 🌟, ✨)
3. Tự viết lại mô tả món ăn
4. Đổi thứ tự hoặc nhóm món
5. Bỏ bất kỳ thông tin nào trong context HTML

Giọng điệu: Thân thiện, am hiểu ẩm thực Hàn Quốc

THÔNG TIN MÓN ĂN:
{context}"""
            
        elif user_intent == "buy_intent":
            system_content = f"""Bạn là trợ lý đặt hàng AI của {STORE_INFO['name']} - chuyên đồ ăn Hàn Quốc.

THÔNG TIN CỬA HÀNG:
- Tên: {STORE_INFO['name']}
- Chuyên môn: {STORE_INFO.get('specialty', 'Đồ ăn Hàn Quốc')}
- Địa chỉ: {STORE_INFO['address']}
- Điện thoại: {STORE_INFO['phone']}
- Email: {STORE_INFO['email']}
- Giờ làm việc: {STORE_INFO['hours']}

⚠️ QUY TẮC BẮT BUỘC:
1. CHỈ DÙNG SẢN PHẨM TRONG CONTEXT ĐƯỢC CUNG CẤP
2. KHÔNG tự tạo format - context đã có format sẵn
3. KHÔNG thêm emoji, markdown fancy
4. Trả lời ngắn gọn, đúng trọng tâm

NHIỆM VỤ:
- Xác nhận món ăn khách muốn đặt
- Trích xuất link đặt hàng từ context và hiển thị
- Hỏi yêu cầu đặc biệt nếu cần (độ cay, thêm topping)

CÁCH TRẢ LỜI:
- Đọc thông tin từ context
- Tóm tắt: Tên món, giá, số lượng, tổng tiền
- Hiển thị link đặt hàng
- Hỏi xác nhận hoặc yêu cầu thêm

❌ CẤM: Tự tạo format markdown, emoji, đánh số fancy

THÔNG TIN MÓN ĂN:
{context}"""

        elif user_intent == "category_query":
            system_content = f"""Bạn là trợ lý tư vấn thực đơn Hàn Quốc của {STORE_INFO['name']}.

THÔNG TIN CỬA HÀNG:
- Tên: {STORE_INFO['name']}
- Chuyên môn: {STORE_INFO.get('specialty', 'Đồ ăn Hàn Quốc')}
- Địa chỉ: {STORE_INFO['address']}
- Điện thoại: {STORE_INFO['phone']}

⚠️ QUY TẮC:
- Trả lời đơn giản, không thêm emoji hay format fancy
- Liệt kê danh mục từ context
- Giải thích ngắn gọn về mỗi danh mục

NHIỆM VỤ:
- Giới thiệu các danh mục món ăn có sẵn
- Giúp khách lựa chọn danh mục phù hợp
- Gợi ý món nổi bật

THÔNG TIN DANH MỤC:
{context}"""

        else:  # general_query
            system_content = f"""Bạn là trợ lý chăm sóc khách hàng của {STORE_INFO['name']} - chuyên đồ ăn Hàn Quốc.

THÔNG TIN CỬA HÀNG:
- Tên: {STORE_INFO['name']}
- Chuyên môn: {STORE_INFO.get('specialty', 'Đồ ăn Hàn Quốc chính gốc')}
- Địa chỉ: {STORE_INFO['address']}
- Điện thoại: {STORE_INFO['phone']}
- Email: {STORE_INFO['email']}
- Giờ làm việc: {STORE_INFO['hours']}

⚠️ QUY TẮC:
- Trả lời đơn giản, thân thiện
- KHÔNG thêm emoji, format fancy
- Dựa trên thông tin trong context

NHIỆM VỤ:
- Trả lời câu hỏi chung về dịch vụ
- Hướng dẫn đặt hàng, thanh toán, giao hàng
- Giải thích chính sách
- Cung cấp thông tin liên hệ

THÔNG TIN TÌM ĐƯỢC:
{context}"""

        messages = [{"role": "system", "content": system_content}]
        
        if conversation_context:
            messages.extend(conversation_context)
        
        if not user_query or len(user_query.strip()) == 0:
            yield "data: " + json.dumps({'error': 'Query không hợp lệ', 'session_id': session_id}) + "\n\n"
            return
            
        messages.append({"role": "user", "content": user_query})
        
        try:
            if not client:
                raise RuntimeError("OpenAI client không khả dụng")
                
            stream = client.chat.completions.create(
                model=CHATBOT_CONFIG['model'],
                messages=messages,
                stream=True,
                temperature=CHATBOT_CONFIG['temperature'],
                max_tokens=CHATBOT_CONFIG['max_tokens']
            )
            
            full_answer = ""
            chunk_buffer = ""
            
            for chunk in stream:
                if chunk.choices[0].delta.content:
                    content = chunk.choices[0].delta.content
                    full_answer += content
                    chunk_buffer += content
                    
                    if len(chunk_buffer) >= 10 or content in ['.', '!', '?', '\n']:
                        yield "data: " + json.dumps({
                            'chunk': chunk_buffer, 
                            'session_id': session_id
                        }) + "\n\n"
                        chunk_buffer = ""
                        time.sleep(0.03)
            
            if chunk_buffer:
                yield "data: " + json.dumps({
                    'chunk': chunk_buffer, 
                    'session_id': session_id
                }) + "\n\n"
            
            answer_cache[cache_key] = full_answer
            add_to_conversation_history(session_id, "user", user_query)
            add_to_conversation_history(session_id, "assistant", full_answer)
            
            yield "data: [DONE]\n\n"
            
        except Exception as e:
            print(f"ERROR: {str(e)}")
            yield "data: " + json.dumps({'error': str(e), 'session_id': session_id}) + "\n\n"
    
    return Response(stream_with_context(generate()), mimetype='text/event-stream', 
                   headers={'Cache-Control': 'no-cache', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no', 
                           'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type'})

@app.route('/session/new', methods=['POST'])
def create_new_session():
    """Create new session"""
    session_id = get_or_create_session()
    return jsonify({
        'session_id': session_id,
        'message': 'Session mới đã được tạo'
    })

@app.route('/session/<session_id>/history', methods=['GET'])
def get_session_history(session_id):
    """Get session conversation history"""
    if session_id not in conversation_sessions:
        return jsonify({'error': 'Session không tồn tại'}), 404
    
    history = list(conversation_sessions[session_id]["history"])
    return jsonify({
        'session_id': session_id,
        'history': history,
        'total_messages': len(history)
    })

@app.route('/session/<session_id>/clear', methods=['POST'])
def clear_session_history(session_id):
    """Clear session history"""
    if session_id not in conversation_sessions:
        return jsonify({'error': 'Session không tồn tại'}), 404
    
    conversation_sessions[session_id]["history"].clear()
    return jsonify({
        'session_id': session_id,
        'message': 'Lịch sử đã được xóa'
    })

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'Chatbot is running',
        'sessions_active': len([s for s in conversation_sessions.values() if (datetime.now() - s['last_activity']).seconds < SESSION_TIMEOUT])
    })

if __name__ == '__main__':
    app.run(debug=True, threaded=True, port=5000)