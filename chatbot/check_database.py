#!/usr/bin/env python3
"""
Script kiểm tra database hiện tại có món gà không
"""

import mysql.connector
from app_config import DB_CONFIG

try:
    # Kết nối database
    conn = mysql.connector.connect(
        host=DB_CONFIG['host'],
        user=DB_CONFIG['user'],
        password=DB_CONFIG['password'],
        database=DB_CONFIG['database'],
        port=DB_CONFIG.get('port', 3306)
    )
    cursor = conn.cursor(dictionary=True)
    
    # Kiểm tra món gà
    query = """
    SELECT 
        p.id,
        p.name,
        p.price,
        c.name as category_name,
        p.active
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.name LIKE '%gà%' OR p.name LIKE '%Gà%' 
       OR p.name LIKE '%chicken%' OR p.name LIKE '%Chicken%'
       OR p.name LIKE '%Dak%'
       OR c.name LIKE '%gà%' OR c.name LIKE '%Gà%'
    ORDER BY p.id
    """
    
    cursor.execute(query)
    chicken_products = cursor.fetchall()
    
    print("=" * 60)
    print("KIỂM TRA MÓN GÀ TRONG DATABASE")
    print("=" * 60)
    
    if chicken_products:
        print(f"\n✅ Tìm thấy {len(chicken_products)} món gà:\n")
        for i, product in enumerate(chicken_products, 1):
            status = "✅ Active" if product['active'] else "❌ Inactive"
            print(f"{i}. [{status}] {product['name']}")
            print(f"   Giá: {product['price']:,} VND")
            print(f"   Danh mục: {product['category_name']}")
            print()
    else:
        print("\n❌ KHÔNG TÌM THẤY MÓN GÀ NÀO!")
        print("\n💡 KHUYẾN NGHỊ:")
        print("   1. Kiểm tra file SQL đang dùng")
        print("   2. Import file: backend/food-delivery-service/database/korean-food-delivery.sql")
        print("   3. Chạy lại: python setup_food_delivery_data.py")
    
    # Kiểm tra tổng số sản phẩm
    cursor.execute("SELECT COUNT(*) as total FROM products WHERE active = TRUE")
    total = cursor.fetchone()
    print(f"\n📊 Tổng số sản phẩm active: {total['total']}")
    
    # Kiểm tra danh mục
    cursor.execute("SELECT name FROM categories ORDER BY id")
    categories = cursor.fetchall()
    print(f"\n📂 Danh mục hiện có ({len(categories)}):")
    for cat in categories:
        print(f"   - {cat['name']}")
    
    cursor.close()
    conn.close()
    
    print("\n" + "=" * 60)
    
except mysql.connector.Error as err:
    print(f"❌ Lỗi kết nối database: {err}")
    print("\n💡 Kiểm tra:")
    print("   1. MySQL server đang chạy?")
    print("   2. Database 'food_delivery' đã tồn tại?")
    print("   3. Thông tin kết nối trong app_config.py đúng?")
except Exception as e:
    print(f"❌ Lỗi: {e}")

