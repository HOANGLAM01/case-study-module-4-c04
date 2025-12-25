
DROP DATABASE IF EXISTS food_delivery;
CREATE DATABASE food_delivery CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE food_delivery;


CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(19, 2) NOT NULL,
    image_url VARCHAR(500),
    spicy_level INT DEFAULT 0,
    quantity INT NOT NULL DEFAULT 0,
    category_id BIGINT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category_id (category_id),
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE toppings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(19, 2) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE product_toppings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    topping_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (topping_id) REFERENCES toppings(id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_topping (product_id, topping_id),
    INDEX idx_product_id (product_id),
    INDEX idx_topping_id (topping_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    shipping_address VARCHAR(500) NOT NULL,
    shipping_phone VARCHAR(20),
    status ENUM('PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    shipping_fee DECIMAL(19, 2) DEFAULT 0,
    discount_amount DECIMAL(19, 2) DEFAULT 0,
    total_amount DECIMAL(19, 2) NOT NULL,
    coupon_code VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE order_items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(19, 2) NOT NULL,
    customization VARCHAR(500),
    topping_details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order_id (order_id),
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE payments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id BIGINT NOT NULL UNIQUE,
    payment_method ENUM('COD', 'VNPAY', 'MOMO') NOT NULL,
    status ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    amount DECIMAL(19, 2) NOT NULL,
    transaction_id VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_status (status),
    INDEX idx_payment_method (payment_method)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE shipping_zones (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE shipping_rates (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    zone_id BIGINT NOT NULL,
    district VARCHAR(255) NOT NULL,
    fee DECIMAL(19, 2) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (zone_id) REFERENCES shipping_zones(id) ON DELETE CASCADE,
    INDEX idx_zone_id (zone_id),
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



INSERT INTO users (email, password, full_name, phone, address, role, active) VALUES
-- Admin Accounts (password: admin123)
('admin@fooddelivery.com', '$2b$10$VyYbTPaNJ7.Px71w04vPkOIEVHf2UFMTSwGawBHrtLZOUbzQxhCv2', 'Administrator', '0909123456', '123 Admin Street, District 1, HCMC', 'ADMIN', TRUE),
('manager@fooddelivery.com', '$2b$10$VyYbTPaNJ7.Px71w04vPkOIEVHf2UFMTSwGawBHrtLZOUbzQxhCv2', 'Quản Lý Hệ Thống', '0909123457', '456 Manager Ave, District 3, HCMC', 'ADMIN', TRUE),

-- Customer Accounts (password: user123)
('nguyenvana@email.com', '$2b$10$tlz1nwsTrAQlgUrbTYSReepipxNRb6yJypN0Udcigi6OEyUbCX2VS', 'Nguyễn Văn A', '0901234567', '789 Lê Lợi, Quận 1, TP.HCM', 'USER', TRUE),
('tranthib@email.com', '$2b$10$tlz1nwsTrAQlgUrbTYSReepipxNRb6yJypN0Udcigi6OEyUbCX2VS', 'Trần Thị B', '0901234568', '456 Nguyễn Huệ, Quận 1, TP.HCM', 'USER', TRUE),
('levanc@email.com', '$2b$10$tlz1nwsTrAQlgUrbTYSReepipxNRb6yJypN0Udcigi6OEyUbCX2VS', 'Lê Văn C', '0901234569', '123 Hai Bà Trưng, Quận 3, TP.HCM', 'USER', TRUE),
('phamthid@email.com', '$2b$10$tlz1nwsTrAQlgUrbTYSReepipxNRb6yJypN0Udcigi6OEyUbCX2VS', 'Phạm Thị D', '0901234570', '789 Trần Hưng Đạo, Quận 5, TP.HCM', 'USER', TRUE);


INSERT INTO categories (name, description, image_url, active) VALUES
('Món Chính', 'Các món ăn chính: phở, bún, cơm, mì', '/images/main.jpg', TRUE),
('Đồ Uống', 'Trà, cà phê, nước ép, sinh tố', '/images/drinks.jpg', TRUE),
('Toppings & Sides', 'Topping và món phụ', '/images/toppings.jpg', TRUE),
('Combo', 'Combo tiết kiệm', '/images/combo.jpg', TRUE),
('Món Ăn Vặt', 'Snack và đồ ăn vặt', '/images/snacks.jpg', TRUE);


INSERT INTO products (name, description, price, image_url, spicy_level, quantity, category_id, active) VALUES
-- Món Chính
('Phở Bò Tái', 'Phở bò tái truyền thống với nước dùng ngọt từ xương', 65000, '/images/pho-bo.jpg', 0, 100, 1, TRUE),
('Phở Bò Chín', 'Phở bò chín với thịt bò mềm', 70000, '/images/pho-bo-chin.jpg', 0, 100, 1, TRUE),
('Bún Chả Hà Nội', 'Bún chả Hà Nội đặc biệt với thịt nướng thơm ngon', 55000, '/images/bun-cha.jpg', 1, 80, 1, TRUE),
('Bún Bò Huế', 'Bún bò Huế cay nồng đậm đà', 60000, '/images/bun-bo-hue.jpg', 3, 70, 1, TRUE),
('Cơm Tấm Sườn Bì', 'Cơm tấm với sườn nướng và bì', 45000, '/images/com-tam.jpg', 0, 90, 1, TRUE),
('Cơm Gà Xối Mỡ', 'Cơm gà xối mỡ Hải Nam thơm ngon', 50000, '/images/com-ga.jpg', 0, 85, 1, TRUE),
('Hủ Tiếu Nam Vang', 'Hủ tiếu Nam Vang đặc biệt', 55000, '/images/hu-tieu.jpg', 0, 75, 1, TRUE),
('Mì Xào Hải Sản', 'Mì xào với hải sản tươi ngon', 65000, '/images/mi-xao.jpg', 1, 60, 1, TRUE),
('Bánh Mì Thịt Nướng', 'Bánh mì thịt nướng đặc biệt', 25000, '/images/banh-mi.jpg', 1, 120, 1, TRUE),
('Gỏi Cuốn Tôm Thịt', 'Gỏi cuốn tươi ngon với tôm và thịt', 35000, '/images/goi-cuon.jpg', 0, 100, 1, TRUE),

-- Đồ Uống
('Cà Phê Sữa Đá', 'Cà phê phin truyền thống với sữa đặc', 25000, '/images/ca-phe-sua.jpg', 0, 200, 2, TRUE),
('Cà Phê Đen', 'Cà phê đen nguyên chất', 20000, '/images/ca-phe-den.jpg', 0, 200, 2, TRUE),
('Trà Sữa Trân Châu', 'Trà sữa trân châu đường đen', 35000, '/images/tra-sua.jpg', 0, 150, 2, TRUE),
('Trà Đào Cam Sả', 'Trà đào cam sả tươi mát', 40000, '/images/tra-dao.jpg', 0, 130, 2, TRUE),
('Nước Ép Dưa Hấu', 'Nước ép dưa hấu tươi', 30000, '/images/nuoc-ep-dua.jpg', 0, 100, 2, TRUE),
('Sinh Tố Bơ', 'Sinh tố bơ béo ngậy', 35000, '/images/sinh-to-bo.jpg', 0, 90, 2, TRUE),
('Trà Chanh', 'Trà chanh tươi mát', 25000, '/images/tra-chanh.jpg', 0, 150, 2, TRUE),
('Nước Cam Ép', 'Nước cam ép tươi 100%', 35000, '/images/nuoc-cam.jpg', 0, 110, 2, TRUE),

-- Toppings & Sides
('Trứng Ốp La', 'Trứng ốp la giòn', 10000, '/images/trung-op-la.jpg', 0, 200, 3, TRUE),
('Thịt Thêm', 'Phần thịt thêm', 15000, '/images/thit-them.jpg', 0, 150, 3, TRUE),
('Nem Chua Rán', 'Nem chua rán giòn', 20000, '/images/nem-chua-ran.jpg', 0, 100, 3, TRUE),
('Khoai Tây Chiên', 'Khoai tây chiên giòn', 25000, '/images/khoai-tay-chien.jpg', 0, 120, 3, TRUE);


INSERT INTO toppings (name, description, price, active) VALUES
('Trân Châu Đen', 'Trân châu đen dai ngon', 5000, TRUE),
('Trân Châu Trắng', 'Trân châu trắng mềm', 5000, TRUE),
('Thạch Dừa', 'Thạch dừa mát lạnh', 5000, TRUE),
('Thạch Phô Mai', 'Thạch phô mai béo ngậy', 7000, TRUE),
('Pudding', 'Pudding trứng mềm mịn', 8000, TRUE),
('Trứng Ốp La', 'Trứng ốp la thêm', 10000, TRUE),
('Chả Lụa', 'Chả lụa thêm', 10000, TRUE),
('Nem Chua Rán', 'Nem chua rán giòn', 15000, TRUE);


-- Trà sữa có thể thêm topping
INSERT INTO product_toppings (product_id, topping_id) VALUES
(13, 1), (13, 2), (13, 3), (13, 4), (13, 5);

-- Trà đào có thể thêm topping
INSERT INTO product_toppings (product_id, topping_id) VALUES
(14, 1), (14, 3);

-- Cơm tấm có thể thêm topping
INSERT INTO product_toppings (product_id, topping_id) VALUES
(5, 6), (5, 7), (5, 8);


INSERT INTO shipping_zones (name, description, active) VALUES
('Quận 1', 'Trung tâm TP.HCM', TRUE),
('Quận 3', 'Khu vực trung tâm', TRUE),
('Quận 5', 'Khu vực Chợ Lớn', TRUE),
('Quận 10', 'Khu vực lân cận', TRUE),
('Quận Bình Thạnh', 'Khu vực phía Đông', TRUE);


INSERT INTO shipping_rates (zone_id, district, fee, active) VALUES
(1, 'Quận 1', 15000, TRUE),
(1, 'Bến Nghé', 15000, TRUE),
(2, 'Quận 3', 20000, TRUE),
(2, 'Võ Thị Sáu', 20000, TRUE),
(3, 'Quận 5', 25000, TRUE),
(3, 'Chợ Lớn', 25000, TRUE),
(4, 'Quận 10', 30000, TRUE),
(5, 'Quận Bình Thạnh', 35000, TRUE);


INSERT INTO orders (user_id, shipping_address, shipping_phone, status, shipping_fee, discount_amount, total_amount, created_at) VALUES
(3, '789 Lê Lợi, Quận 1, TP.HCM', '0901234567', 'DELIVERED', 15000, 0, 135000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, '456 Nguyễn Huệ, Quận 1, TP.HCM', '0901234568', 'CONFIRMED', 15000, 0, 210000, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, '123 Hai Bà Trưng, Quận 3, TP.HCM', '0901234569', 'OUT_FOR_DELIVERY', 20000, 0, 115000, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(6, '789 Trần Hưng Đạo, Quận 5, TP.HCM', '0901234570', 'PENDING', 25000, 0, 165000, DATE_SUB(NOW(), INTERVAL 30 MINUTE));


INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
-- Order 1 items
(1, 1, 2, 65000),
(1, 11, 2, 25000),

-- Order 2 items
(2, 3, 1, 55000),
(2, 13, 2, 35000),
(2, 4, 1, 60000),

-- Order 3 items
(3, 5, 1, 45000),
(3, 12, 2, 20000),

-- Order 4 items
(4, 2, 1, 70000),
(4, 14, 2, 40000);


INSERT INTO payments (order_id, payment_method, status, amount, transaction_id) VALUES
(1, 'COD', 'COMPLETED', 135000, 'TXN001'),
(2, 'VNPAY', 'PENDING', 210000, 'TXN002'),
(3, 'MOMO', 'PENDING', 115000, 'TXN003'),
(4, 'COD', 'PENDING', 165000, 'TXN004');


SELECT '=== DATABASE SETUP COMPLETED ===' as Status;

SELECT 'Users' as Table_Name, COUNT(*) as Total FROM users
UNION ALL
SELECT 'Categories', COUNT(*) FROM categories
UNION ALL
SELECT 'Products', COUNT(*) FROM products
UNION ALL
SELECT 'Toppings', COUNT(*) FROM toppings
UNION ALL
SELECT 'Product Toppings', COUNT(*) FROM product_toppings
UNION ALL
SELECT 'Shipping Zones', COUNT(*) FROM shipping_zones
UNION ALL
SELECT 'Shipping Rates', COUNT(*) FROM shipping_rates
UNION ALL
SELECT 'Orders', COUNT(*) FROM orders
UNION ALL
SELECT 'Order Items', COUNT(*) FROM order_items
UNION ALL
SELECT 'Payments', COUNT(*) FROM payments;

SELECT '=== ADMIN ACCOUNTS ===' as Info;
SELECT email, full_name, role FROM users WHERE role = 'ADMIN';

SELECT '=== SAMPLE PRODUCTS ===' as Info;
SELECT p.name, c.name as category, p.price, p.quantity 
FROM products p 
LEFT JOIN categories c ON p.category_id = c.id 
LIMIT 5;



COMMIT;

