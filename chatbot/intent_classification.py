import json
import re

from config import client


def classify_user_intent_with_ai(query):
    # Validation input trước khi gửi API
    if not query or len(str(query).strip()) == 0:
        print("Empty query - STOPPING! No fallback allowed")
        raise ValueError("Query cannot be empty - API call required")
    
    intent_prompt = f"""Bạn là một AI chuyên phân tích ý định khách hàng trong dịch vụ giao đồ ăn Food Delivery Service.

Phân tích câu hỏi sau và trả về CHÍNH XÁC một trong các loại:
- "product_query": Khách hàng muốn tìm kiếm, hỏi về món ăn cụ thể, so sánh, giá cả
- "general_query": Khách hỏi chung về dịch vụ, chính sách giao hàng, thanh toán, chào hỏi, cảm ơn
- "category_query": Khách hỏi về danh mục món ăn, thực đơn, nhà hàng
- "buy_intent": Khách hàng muốn đặt món ăn, mua hàng

Câu hỏi: "{query}"

Chỉ trả về một từ: product_query, general_query, category_query, buy_intent"""

    # Kiểm tra client có tồn tại không
    if not client:
        print("OpenAI client not available - CRITICAL ERROR!")
        raise RuntimeError("OpenAI client not initialized - cannot proceed without API")
        
    print(f"Sending intent classification request for query: {query[:100]}...")
    print(f"Query type: {type(query)}, Query repr: {repr(query)}")
    print(f"Attempting API call with model: deepseek/deepseek-chat")
    
    response = client.chat.completions.create(
        model="deepseek/deepseek-chat",
        messages=[{"role": "user", "content": intent_prompt}],
        max_tokens=10,  # Chỉ cần rất ít tokens cho 1 từ
        temperature=0.1
    )
    
    print("API Response received successfully")
    result = response.choices[0].message.content.strip().lower()
    print(f"Raw AI result: '{result}'")
    
    # Validate response
    if "product_query" in result:
        return "product_query"
    elif "general_query" in result:
        return "general_query"
    elif "category_query" in result:
        return "category_query"
    elif "buy_intent" in result:
        return "buy_intent"
    else:
        print(f"Unrecognized AI response: {result} - STOPPING!")
        raise ValueError(f"Invalid AI response: {result}")

# FALLBACK FUNCTION REMOVED - NO FALLBACK ALLOWED
# All functions must use actual API calls
    

def extract_filters_from_query(query, intent):
    """
    Trích xuất filters từ câu hỏi của người dùng dựa trên intent
    """
    if intent == "general_query":
        return None
    
    filter_prompt = f"""Bạn là một AI trích xuất thông tin tìm kiếm món ăn từ câu hỏi của khách hàng.

Phân tích câu hỏi và trả về JSON với các filter sau (chỉ bao gồm những filter có thể xác định được):

⚠️ QUY TẮC QUAN TRỌNG:
- KHÔNG dùng "product_name" cho từ khóa chung như "gà", "canh", "mì", "cơm"
- CHỈ dùng "product_name" khi khách hỏi TÊN MÓN CỤ THỂ như "Kimchi Jjigae", "Bulgogi", "Bibimbap"
- Với từ khóa chung → để trống filters → để semantic search tự tìm

Các filter có thể có:
- "product_name": [TÊN MÓN CỤ THỂ - CHỈ dùng khi khách nói rõ tên món, VD: "Kimchi Jjigae", "Pizza Margherita"]
- "categories": [danh mục - VD: "Gà Rán & Gà Nướng", "Canh & Soup", "BBQ & Thịt Nướng"]
- "price_range": [giá_min, giá_max] (đơn vị VND)
- "min_rating": số sao tối thiểu (1-5)
- "in_stock_only": true/false
- "spice_level": "độ cay" ("không cay", "ít cay", "cay vừa", "cay")

VÍ DỤ:
- "Có món gà không?" → {{}} (không filter, để semantic search tìm)
- "Tìm Kimchi Jjigae" → {{"product_name": ["Kimchi Jjigae"]}}
- "Món canh nào ngon?" → {{}} (không filter)
- "Gợi ý món cay" → {{"spice_level": "cay"}}

Câu hỏi: "{query}"

Trả về JSON thuần túy (có thể là {{}} nếu không có filter cụ thể):"""

    # Kiểm tra client có tồn tại không
    if not client:
        print("OpenAI client not available for filter extraction - CRITICAL ERROR!")
        raise RuntimeError("OpenAI client required for filter extraction")
        
    response = client.chat.completions.create(
        model="deepseek/deepseek-chat",
        messages=[{"role": "user", "content": filter_prompt}],
        max_tokens=500,  # Giảm max_tokens
        temperature=0.1
    )
    
    result = response.choices[0].message.content.strip()
    
    json_match = re.search(r'\{.*\}', result, re.DOTALL)
    if json_match:
        filters = json.loads(json_match.group())
        
        # Safely extract spice level and cuisine type
        spice_level = filters.get("spice_level", "")
        cuisine_type = filters.get("cuisine_type", "")
        
        variants_filter = []
        if spice_level and spice_level.strip():
            variants_filter.append({"attributeName": "spice_level", "attributeValue": spice_level.lower().strip()})
        if cuisine_type and cuisine_type.strip():
            variants_filter.append({"attributeName": "cuisine_type", "attributeValue": cuisine_type.lower().strip()})
            
        if variants_filter:
            filters["variants"] = variants_filter
       
        return filters if filters else None
    
    # No fallback - if we can't extract filters, return None
    print("Could not extract filters from AI response")
    return None



def extract_products_data_from_query(query):
    """
    Trích xuất product data từ câu hỏi của người dùng với focus vào buy intent
    Bao gồm tên sản phẩm, biến thể (màu sắc, size) và số lượng
    """
    
    filter_prompt = f"""Bạn là một AI trích xuất thông tin đặt món ăn từ câu hỏi của khách hàng.

Phân tích câu hỏi và trả về JSON với các thông tin sau (chỉ bao gồm những thông tin có thể xác định được):

THÔNG TIN MÓN ĂN:
- "product_name": tên món ăn cụ thể (ví dụ: "Phở bò", "Bún chả", "Cơm tấm", "Pizza Margherita")
THÔNG TIN BIẾN THỂ:
- "variants": {{
    "spice_level": "độ cay" (ví dụ: "không cay", "ít cay", "cay vừa", "cay"),
    "size": "kích thước" (ví dụ: "nhỏ", "vừa", "lớn", "đặc biệt"),
  }}

THÔNG TIN ĐẶT HÀNG:
- "quantity": số lượng muốn đặt (mặc định là 1 nếu không nói rõ)
- "buy_intent": true/false (có ý định đặt món hay chỉ hỏi thông tin)
HƯỚNG DẪN PHÂN TÍCH:
- Chú ý các từ khóa đặt hàng: "đặt", "mua", "order", "lấy", "cho tôi", "giao"
- Trích xuất số lượng từ: "2 phần", "1 đĩa", "3 suất"
- Nhận diện độ cay và kích thước một cách chính xác
- Nếu không rõ tên món ăn cụ thể, chỉ ghi category (Món Việt/Đồ ăn nhanh)

Câu hỏi: "{query}"

Ví dụ output:
{{
  "product_name": "Phở bò",
  "variants": {{
    "spice_level": "không cay",
    "size": "vừa"
  }},
  "quantity": 2,
  "buy_intent": true,
}}

Trả về JSON thuần túy, không có text khác:"""

    # Kiểm tra client có tồn tại không
    if not client:
        print("OpenAI client not available for product data extraction - CRITICAL ERROR!")
        raise RuntimeError("OpenAI client required for product data extraction")
        
    response = client.chat.completions.create(
        model="deepseek/deepseek-chat",
        messages=[{"role": "user", "content": filter_prompt}],
        max_tokens=500,  # Giảm max_tokens
        temperature=0.1
    )
    
    result = response.choices[0].message.content.strip()
    print("result")
    print(result)
    
    # Thử parse JSON trực tiếp trước
    try:
        filters = json.loads(result)
        print(f"Direct JSON parse successful: {filters}")
        
    except json.JSONDecodeError:
        # Nếu không được, thử tìm trong markdown code block
        json_match = re.search(r'```json\s*(\{.*?\})\s*```', result, re.DOTALL)
        if json_match:
            try:
                json_content = json_match.group(1)
                filters = json.loads(json_content)
            except json.JSONDecodeError as e:
                print(f"JSON decode error: {e}")
                print(f"Raw result: {result}")
                raise ValueError(f"Cannot parse AI response: {result}")
        else:
            print("No JSON found in response")
            print(f"Raw result: {result}")
            raise ValueError(f"Invalid AI response format: {result}")
    
    # Validation và làm sạch data
    cleaned_filters = {}
    
    # Xử lý tên sản phẩm
    if filters.get('product_name'):
        cleaned_filters['product_name'] = filters['product_name'].strip()
                
    
    # Xử lý variants
    if filters.get('variants') and isinstance(filters['variants'], dict):
        variants = {}
        if filters['variants'].get('spice_level'):
            variants['spice_level'] = filters['variants']['spice_level'].strip().lower()
        if filters['variants'].get('size'):
            variants['size'] = str(filters['variants']['size']).strip().lower()
       
        
        if variants:
            cleaned_filters['variants'] = variants
    
    # Xử lý quantity
    if filters.get('quantity'):
        try:
            qty = int(filters['quantity'])
            if qty > 0:
                cleaned_filters['quantity'] = qty
        except (ValueError, TypeError):
            cleaned_filters['quantity'] = 1
    else:
        cleaned_filters['quantity'] = 1
    
    # Xử lý buy_intent
    if filters.get('buy_intent') is not None:
        cleaned_filters['buy_intent'] = bool(filters['buy_intent'])
                 
    print(f"Extracted product data: {cleaned_filters}")
    return cleaned_filters if cleaned_filters else {}
