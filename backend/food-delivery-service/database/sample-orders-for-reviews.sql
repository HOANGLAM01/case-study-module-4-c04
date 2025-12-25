

USE food_delivery;


INSERT INTO orders (user_id, shipping_address, shipping_phone, total_amount, shipping_fee, status, created_at, updated_at) VALUES
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 80000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 120000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 95000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 21 DAY), DATE_SUB(NOW(), INTERVAL 19 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 75000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 28 DAY), DATE_SUB(NOW(), INTERVAL 26 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 150000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 110000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 17 DAY), DATE_SUB(NOW(), INTERVAL 15 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 85000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 24 DAY), DATE_SUB(NOW(), INTERVAL 22 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 130000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 31 DAY), DATE_SUB(NOW(), INTERVAL 29 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 90000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_SUB(NOW(), INTERVAL 11 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 100000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 115000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 27 DAY), DATE_SUB(NOW(), INTERVAL 25 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 95000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 9 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 125000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 16 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 105000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 23 DAY), DATE_SUB(NOW(), INTERVAL 21 DAY)),
(3, '789 Lê Lợi, Quận Hoàn Kiếm, Hà Nội', '0901234567', 88000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_SUB(NOW(), INTERVAL 28 DAY));


INSERT INTO orders (user_id, shipping_address, shipping_phone, total_amount, shipping_fee, status, created_at, updated_at) VALUES
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 92000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 135000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_SUB(NOW(), INTERVAL 11 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 78000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 110000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 27 DAY), DATE_SUB(NOW(), INTERVAL 25 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 145000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 9 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 98000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 16 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 120000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 23 DAY), DATE_SUB(NOW(), INTERVAL 21 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 87000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_SUB(NOW(), INTERVAL 28 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 102000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 125000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 19 DAY), DATE_SUB(NOW(), INTERVAL 17 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 93000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 26 DAY), DATE_SUB(NOW(), INTERVAL 24 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 108000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 115000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 13 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 95000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 22 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY)),
(4, '456 Nguyễn Huệ, Quận Ba Đình, Hà Nội', '0901234568', 140000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 29 DAY), DATE_SUB(NOW(), INTERVAL 27 DAY));


INSERT INTO orders (user_id, shipping_address, shipping_phone, total_amount, shipping_fee, status, created_at, updated_at) VALUES
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 105000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 128000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 82000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 19 DAY), DATE_SUB(NOW(), INTERVAL 17 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 115000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 26 DAY), DATE_SUB(NOW(), INTERVAL 24 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 97000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 135000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 13 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 88000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 22 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 122000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 29 DAY), DATE_SUB(NOW(), INTERVAL 27 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 103000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 11 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 118000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 91000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 25 DAY), DATE_SUB(NOW(), INTERVAL 23 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 110000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 125000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 95000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 21 DAY), DATE_SUB(NOW(), INTERVAL 19 DAY)),
(5, '123 Hai Bà Trưng, Quận Đống Đa, Hà Nội', '0901234569', 138000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 28 DAY), DATE_SUB(NOW(), INTERVAL 26 DAY));


INSERT INTO orders (user_id, shipping_address, shipping_phone, total_amount, shipping_fee, status, created_at, updated_at) VALUES
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 112000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 98000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 11 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 145000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 87000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 25 DAY), DATE_SUB(NOW(), INTERVAL 23 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 125000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 105000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 92000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 21 DAY), DATE_SUB(NOW(), INTERVAL 19 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 133000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 28 DAY), DATE_SUB(NOW(), INTERVAL 26 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 108000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 118000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 17 DAY), DATE_SUB(NOW(), INTERVAL 15 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 95000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 24 DAY), DATE_SUB(NOW(), INTERVAL 22 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 128000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 103000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_SUB(NOW(), INTERVAL 11 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 115000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY)),
(6, '789 Trần Hưng Đạo, Quận Cầu Giấy, Hà Nội', '0901234570', 140000, 15000, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 27 DAY), DATE_SUB(NOW(), INTERVAL 25 DAY));


SET @start_order_id = (SELECT MAX(id) - 59 FROM orders);


INSERT INTO order_items (order_id, product_id, quantity, price) VALUES

(@start_order_id, 1, 1, 65000),      -- Order 1: Phở Bò
(@start_order_id + 1, 1, 1, 65000),  -- Order 2: Phở Bò
(@start_order_id + 2, 1, 1, 65000),  -- Order 3: Phở Bò
(@start_order_id + 3, 2, 1, 60000),  -- Order 4: Bún Chả
(@start_order_id + 4, 5, 2, 45000),  -- Order 5: Trà Sữa x2
(@start_order_id + 5, 11, 2, 40000), -- Order 6: Gỏi Cuốn x2
(@start_order_id + 6, 12, 2, 35000), -- Order 7: Nem Rán x2
(@start_order_id + 7, 13, 2, 50000), -- Order 8: Chả Giò x2
(@start_order_id + 8, 14, 1, 75000), -- Order 9: Bánh Xèo
(@start_order_id + 9, 15, 1, 55000), -- Order 10: Bánh Cuốn
(@start_order_id + 10, 16, 1, 30000),-- Order 11: Xôi Gà
(@start_order_id + 11, 17, 1, 35000),-- Order 12: Cháo Lòng
(@start_order_id + 12, 23, 2, 10000),-- Order 13: Trà Đá x2
(@start_order_id + 13, 1, 1, 65000), -- Order 14: Phở Bò (review tiêu cực)
(@start_order_id + 14, 1, 1, 65000), -- Order 15: Phở Bò


(@start_order_id + 15, 1, 1, 65000), -- Order 16: Phở Bò
(@start_order_id + 16, 2, 1, 60000), -- Order 17: Bún Chả
(@start_order_id + 17, 3, 1, 55000), -- Order 18: Cơm Tấm
(@start_order_id + 18, 4, 1, 25000), -- Order 19: Bánh Mì
(@start_order_id + 19, 5, 2, 45000), -- Order 20: Trà Sữa x2
(@start_order_id + 20, 5, 2, 45000), -- Order 21: Trà Sữa x2
(@start_order_id + 21, 7, 1, 40000), -- Order 22: Sinh Tố Bơ
(@start_order_id + 22, 9, 1, 70000), -- Order 23: Bún Bò Huế
(@start_order_id + 23, 11, 2, 40000),-- Order 24: Gỏi Cuốn x2
(@start_order_id + 24, 13, 2, 50000),-- Order 25: Chả Giò x2
(@start_order_id + 25, 15, 1, 55000),-- Order 26: Bánh Cuốn
(@start_order_id + 26, 19, 1, 50000),-- Order 27: Sủi Cảo
(@start_order_id + 27, 21, 1, 35000),-- Order 28: Nước Ép Cam
(@start_order_id + 28, 27, 1, 45000),-- Order 29: Product 27
(@start_order_id + 29, 5, 1, 45000), -- Order 30: Trà Sữa (review tiêu cực)


(@start_order_id + 30, 3, 1, 55000), -- Order 31: Cơm Tấm
(@start_order_id + 31, 3, 1, 55000), -- Order 32: Cơm Tấm
(@start_order_id + 32, 1, 1, 65000), -- Order 33: Phở Bò
(@start_order_id + 33, 4, 1, 25000), -- Order 34: Bánh Mì
(@start_order_id + 34, 5, 2, 45000), -- Order 35: Trà Sữa x2
(@start_order_id + 35, 6, 1, 30000), -- Order 36: Cà Phê Đen
(@start_order_id + 36, 7, 1, 40000), -- Order 37: Sinh Tố Bơ
(@start_order_id + 37, 8, 1, 75000), -- Order 38: Mì Quảng
(@start_order_id + 38, 10, 1, 65000),-- Order 39: Hủ Tiếu
(@start_order_id + 39, 12, 2, 35000),-- Order 40: Nem Rán x2
(@start_order_id + 40, 14, 1, 75000),-- Order 41: Bánh Xèo
(@start_order_id + 41, 16, 1, 30000),-- Order 42: Xôi Gà
(@start_order_id + 42, 18, 2, 20000),-- Order 43: Bánh Bao x2
(@start_order_id + 43, 22, 1, 25000),-- Order 44: Nước Chanh
(@start_order_id + 44, 26, 1, 50000),-- Order 45: Product 26


(@start_order_id + 45, 3, 1, 55000), -- Order 46: Cơm Tấm
(@start_order_id + 46, 5, 2, 45000), -- Order 47: Trà Sữa x2
(@start_order_id + 47, 6, 1, 30000), -- Order 48: Cà Phê Đen
(@start_order_id + 48, 7, 1, 40000), -- Order 49: Sinh Tố Bơ
(@start_order_id + 49, 8, 1, 75000), -- Order 50: Mì Quảng
(@start_order_id + 50, 10, 1, 65000),-- Order 51: Hủ Tiếu
(@start_order_id + 51, 12, 2, 35000),-- Order 52: Nem Rán x2
(@start_order_id + 52, 14, 1, 75000),-- Order 53: Bánh Xèo
(@start_order_id + 53, 16, 1, 30000),-- Order 54: Xôi Gà
(@start_order_id + 54, 18, 2, 20000),-- Order 55: Bánh Bao x2
(@start_order_id + 55, 20, 1, 45000),-- Order 56: Hoành Thánh
(@start_order_id + 56, 24, 1, 20000),-- Order 57: Sữa Đậu Nành
(@start_order_id + 57, 25, 1, 30000),-- Order 58: Nước Dừa
(@start_order_id + 58, 28, 1, 50000),-- Order 59: Product 28
(@start_order_id + 59, 1, 1, 65000); -- Order 60: Phở Bò


SELECT 'Orders created successfully!' as message;
SELECT COUNT(*) as total_orders FROM orders WHERE status = 'DELIVERED';
SELECT COUNT(*) as total_order_items FROM order_items;

-- Xem 10 orders mới nhất
SELECT 
    o.id,
    o.user_id,
    u.full_name,
    o.status,
    o.total_amount,
    o.created_at
FROM orders o
JOIN users u ON o.user_id = u.id
ORDER BY o.id DESC
LIMIT 10;

COMMIT;



