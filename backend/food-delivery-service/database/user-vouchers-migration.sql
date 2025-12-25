

USE food_delivery;

-- Create user_vouchers table
CREATE TABLE IF NOT EXISTS user_vouchers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    voucher_id BIGINT NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    used_at TIMESTAMP NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_voucher (user_id, voucher_id),
    INDEX idx_user_id (user_id),
    INDEX idx_voucher_id (voucher_id),
    INDEX idx_used (used)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert welcome voucher if not exists
INSERT IGNORE INTO vouchers (code, description, discount_type, discount_value, min_order_value, max_discount, usage_limit, usage_count, valid_from, valid_to, active)
VALUES (
    'WELCOME10',
    'Voucher chào mừng thành viên mới - Giảm 10%',
    'PERCENTAGE',
    10.00,
    50000.00,
    50000.00,
    NULL,
    0,
    NOW(),
    DATE_ADD(NOW(), INTERVAL 1 YEAR),
    TRUE
);

-- Check results
SELECT 'User Vouchers table created successfully!' AS status;
SELECT * FROM vouchers WHERE code = 'WELCOME10';

