#!/usr/bin/env python3
"""
Script thiết lập dữ liệu cho Food Delivery Chatbot
Tạo FAISS index từ các file text và API endpoints
"""

import os
import sys
import requests
from setup_faiss import (
    add_multiple_text_files_to_faiss,
    get_data_from_api,
    create_chunks_with_metadata,
    add_plain_texts_to_faiss,
    get_products_statistics,
    search_with_metadata_filtering
)
from app_config import BACKEND_API_URL, API_ENDPOINTS
from langchain_text_splitters import RecursiveCharacterTextSplitter

def setup_food_delivery_chatbot():
    """
    Thiết lập chatbot cho Food Delivery Service
    Bao gồm: text files + products từ API
    """
    print("FOOD DELIVERY CHATBOT SETUP")
    print("=" * 50)
    
    # Danh sách các file text cần index
    text_files = [
        "text1.txt",  # Chính sách bảo mật
        "text2.txt",  # Chính sách thanh toán  
        "text3.txt",  # Chính sách giao hàng
        "text4.txt"   # Thông tin cửa hàng
    ]
    
    print("Dang index cac file text...")
    
    # Kiểm tra các file tồn tại
    missing_files = []
    for file in text_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print(f"[ERROR] Thieu cac file: {missing_files}")
        return False
    
    # Thêm các file text vào FAISS index
    result = add_multiple_text_files_to_faiss(
        text_files, 
        overwrite_existing=True,
        chunk_size=500,
        chunk_overlap=50
    )
    
    if result['success']:
        print("[OK] Da index thanh cong cac file text!")
        print(f"[INFO] Tong so chunks text: {result['total_vectors']}")
        print(f"[INFO] Files da xu ly: {result['total_files_processed']}")
    else:
        print(f"[ERROR] Loi khi index: {result.get('error', 'Unknown error')}")
        return False
    
    # Lấy dữ liệu sản phẩm từ Database
    print("\nDang index cac san pham tu Database...")
    
    try:
        import mysql.connector
        from app_config import DB_CONFIG
        
        # Kết nối database
        conn = mysql.connector.connect(
            host=DB_CONFIG['host'],
            user=DB_CONFIG['user'],
            password=DB_CONFIG['password'],
            database=DB_CONFIG['database'],
            port=DB_CONFIG.get('port', 3306)
        )
        cursor = conn.cursor(dictionary=True)
        
        # Query lấy tất cả sản phẩm
        query = """
        SELECT 
            p.id as product_id,
            p.name,
            p.description,
            p.price,
            p.quantity as stock_quantity,
            COALESCE(p.spicy_level, 0) as spicy_level,
            p.active as is_available,
            COALESCE(p.rating, 0) as rating,
            c.name as category_name,
            p.image_url
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.active = TRUE
        """
        
        cursor.execute(query)
        products = cursor.fetchall()
        
        print(f"[OK] Fetched {len(products)} products from Database")
        
        # Tạo text descriptions cho mỗi product với metadata
        product_texts = []
        product_metadatas = []
        
        for product in products:
            name = product.get('name', 'Unknown')
            desc = product.get('description', '')
            price = product.get('price', 0)
            category = product.get('category_name', '')
            rating = product.get('rating', 0)
            spicy = product.get('spicy_level', 0)
            stock = product.get('stock_quantity', 0)
            product_id = product.get('product_id', 0)
            image_url = product.get('image_url', '')
            
            # Độ cay mapping
            spicy_map = {0: "Không cay", 1: "Ít cay", 2: "Cay vừa", 3: "Cay", 4: "Cay lắm"}
            spicy_text = spicy_map.get(spicy, "")
            
            # Trích xuất từ khóa để search tốt hơn
            # VD: "Korean Fried Chicken" -> thêm từ "gà", "chicken", "gà rán"
            keywords = []
            name_lower = name.lower()
            desc_lower = desc.lower() if desc else ""
            
            # Mapping từ tiếng Anh sang tiếng Việt
            if 'chicken' in name_lower or 'chicken' in desc_lower or 'dak' in name_lower:
                keywords.extend(['gà', 'chicken', 'gà rán', 'gà chiên', 'gà nướng'])
            if 'jjigae' in name_lower or 'soup' in name_lower or 'canh' in category.lower():
                keywords.extend(['canh', 'soup', 'lẩu', 'nước'])
            if 'bibimbap' in name_lower or 'rice' in name_lower or 'cơm' in name_lower:
                keywords.extend(['cơm', 'rice', 'cơm trộn'])
            if 'noodle' in name_lower or 'mì' in name_lower or 'ramyeon' in name_lower:
                keywords.extend(['mì', 'noodle', 'bún'])
            if 'kimchi' in name_lower:
                keywords.extend(['kim chi', 'kimchi', 'kim chee'])
            if 'bulgogi' in name_lower or 'galbi' in name_lower or 'bbq' in name_lower:
                keywords.extend(['nướng', 'bbq', 'thịt nướng', 'bò nướng'])
                
            keyword_text = ' '.join(set(keywords)) if keywords else ''
            
            # Tạo text mô tả sản phẩm chi tiết với keywords
            product_text = f"""Tên món: {name}
Danh mục: {category}
Giá: {price:,} VND
Đánh giá: {rating}/5 sao
Độ cay: {spicy_text}
Tình trạng: {'Còn hàng' if stock > 0 else 'Hết hàng'}
Mô tả: {desc}
Từ khóa tìm kiếm: {keyword_text}"""
            
            product_texts.append(product_text)
            
            # Metadata để filter
            metadata = {
                'product_id': product_id,
                'product_name': name,
                'category_names': [category] if category else [],
                'min_price': float(price),
                'max_price': float(price),
                'rating_value': float(rating) if rating else 0,
                'spicy_level': spicy,
                'stock_quantity': stock,
                'in_stock': stock > 0,
                'image_url': image_url,
                'short_description': desc[:180] if desc else name,
                'source_endpoint': f"{BACKEND_API_URL}/api/v1/products"
            }
            product_metadatas.append(metadata)
        
        cursor.close()
        conn.close()
        
        # Thêm product texts vào FAISS với metadata
        if product_texts:
            add_result = add_plain_texts_to_faiss(
                product_texts, 
                overwrite_existing=False,
                metadatas=product_metadatas
            )
            if add_result['success']:
                print(f"[OK] Added {len(product_texts)} product texts with metadata to FAISS")
                print(f"[INFO] Tong so chunks sau index san pham: {add_result.get('total_vectors', 0)}")
            else:
                print(f"[WARN] Loi khi them product chunks: {add_result.get('error', 'Unknown')}")
        
    except Exception as e:
        print(f"[ERROR] Loi khi fetch tu Database: {e}")
        import traceback
        traceback.print_exc()
        print("Continuing with text-only setup...")
    
    # Lấy thống kê
    print("\nTHONG KE DU LIEU:")
    try:
        stats = get_products_statistics()
        if 'error' not in stats:
            print(f"[INFO] Tong so chunks: {stats.get('total_chunks', 0)}")
            print(f"[INFO] Tong so nha hang: {stats.get('total_brands', 0)}")
            print(f"[INFO] Tong so danh muc: {len(stats.get('categories', {}))}")
            print(f"[INFO] Danh gia trung binh: {stats.get('avg_rating', 0):.1f}/5")
        else:
            print(f"[WARN] Khong the lay thong ke: {stats['error']}")
    except Exception as e:
        print(f"[WARN] Loi khi lay thong ke: {e}")
    
    # Test tìm kiếm
    print("\nTEST TIM KIEM:")
    test_queries = [
        "Ga ran Hàn Quốc",
        "Kimchi Jjigae",
        "Giao hang",
        "Thanh toan"
    ]
    
    for query in test_queries:
        try:
            results = search_with_metadata_filtering(query, top_k=2)
            print(f"[SEARCH] '{query}': {len(results)} ket qua")
            for i, result in enumerate(results[:1], 1):
                print(f"   {i}. Score: {result['relevance_score']:.3f}")
                print(f"      Text: {result['text'][:80]}...")
        except Exception as e:
            print(f"   [ERROR] Loi: {e}")
    
    print("\nSETUP HOAN THANH!")
    print("=" * 50)
    print("Huong dan su dung:")
    print("1. Chay chatbot: python app.py")
    print("2. Truy cap frontend de test chatbot")
    print("3. API endpoints:")
    print("   - POST /ask: Gui cau hoi")
    print("   - POST /session/new: Tao session moi")
    print("   - GET /health: Kiem tra trang thai")
    
    return True

if __name__ == "__main__":
    success = setup_food_delivery_chatbot()
    sys.exit(0 if success else 1)
