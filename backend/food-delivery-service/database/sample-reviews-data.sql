

USE food_delivery;


SET @start_order_id = (SELECT MAX(id) - 59 FROM orders);



-- Product 1: Phở Bò (3 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(1, 3, @start_order_id, 5, 'Phở rất ngon, nước dùng đậm đà và thơm. Thịt bò tươi, mềm. Sẽ order lại!', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, 4, @start_order_id + 15, 5, 'Xuất sắc! Phở có vị truyền thống, nước dùng ngọt tự nhiên.', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY)),
(1, 5, @start_order_id + 32, 4, 'Ngon nhưng phần thịt hơi ít. Nhìn chung vẫn oke!', DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 15 DAY));

-- Product 2: Bún Chả (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(2, 3, @start_order_id + 3, 5, 'Bún chả Hà Nội chuẩn vị! Chả nướng thơm lừng.', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 4, @start_order_id + 16, 4, 'Ngon tuy nhiên hơi ít chả. Giá hơi cao.', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY));

-- Product 3: Cơm Tấm Sườn (3 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(3, 5, @start_order_id + 30, 5, 'Cơm tấm sườn nướng ngon xuất sắc! Sườn mềm, gia vị vừa ăn.', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 6, @start_order_id + 45, 5, 'Rất ngon, đúng vị Sài Gòn. Highly recommended!', DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),
(3, 4, @start_order_id + 17, 4, 'Ngon nhưng phần ăn hơi nhỏ so với giá tiền.', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY));

-- Product 4: Bánh Mì (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(4, 4, @start_order_id + 18, 5, 'Bánh mì Sài Gòn chuẩn! Bánh giòn, nhân đầy đủ và tươi.', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 5, @start_order_id + 33, 5, 'Rất ngon và giá hợp lý. Giao đến vẫn còn nóng!', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY));

-- Product 5: Trà Sữa Trân Châu (3 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(5, 6, @start_order_id + 46, 5, 'Trà sữa ngon tuyệt! Độ ngọt vừa phải, trân châu mềm dai.', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(5, 3, @start_order_id + 4, 5, 'Yêu thích! Vị trà sữa đậm đà, không bị ngấy.', DATE_SUB(NOW(), INTERVAL 9 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY)),
(5, 4, @start_order_id + 19, 4, 'Ngon nhưng hơi ngọt. Nên có option điều chỉnh độ ngọt.', DATE_SUB(NOW(), INTERVAL 11 DAY), DATE_SUB(NOW(), INTERVAL 11 DAY));

-- Product 6: Cà Phê Đen (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(6, 5, @start_order_id + 35, 5, 'Cà phê đậm vị, đúng chuẩn Việt Nam. Perfect!', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(6, 6, @start_order_id + 47, 4, 'Ngon nhưng cần thêm đá vì ít quá.', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY));

-- Product 7: Sinh Tố Bơ (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(7, 5, @start_order_id + 36, 4, 'Sinh tố bơ sánh mịn, ngon. Tuy nhiên hơi ngọt.', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(7, 4, @start_order_id + 21, 3, 'Ổn nhưng không đặc biệt. Vị hơi nhạt.', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY));

-- Product 8: Mì Quảng (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(8, 5, @start_order_id + 37, 5, 'Mì quảng đậm đà, topping nhiều. Rất ngon!', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(8, 6, @start_order_id + 49, 5, 'Chuẩn vị miền Trung! Sẽ order thường xuyên.', DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY));

-- Product 9: Bún Bò Huế (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(9, 4, @start_order_id + 22, 5, 'Bún bò Huế cay nồng đúng vị! Cực kỳ ngon.', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY));

-- Product 10: Hủ Tiếu (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(10, 5, @start_order_id + 38, 5, 'Hủ tiếu Nam Vang ngon tuyệt! Nước dùng ngọt thanh.', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(10, 6, @start_order_id + 50, 5, 'Rất ngon, phần ăn nhiều. Giá hợp lý!', DATE_SUB(NOW(), INTERVAL 11 DAY), DATE_SUB(NOW(), INTERVAL 11 DAY));

-- Product 11: Gỏi Cuốn (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(11, 3, @start_order_id + 5, 4, 'Gỏi cuốn tươi ngon, tôm to. Nước chấm đậm đà.', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(11, 4, @start_order_id + 23, 3, 'Tạm ổn. Gỏi cuốn hơi khô vì giao lâu.', DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_SUB(NOW(), INTERVAL 13 DAY));

-- Product 12: Nem Rán (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(12, 3, @start_order_id + 6, 5, 'Nem rán giòn rụm, chấm mắm ngon xuất sắc!', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(12, 5, @start_order_id + 39, 5, 'Cực kỳ ngon! Giao đến vẫn còn giòn.', DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY));

-- Product 13: Chả Giò (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(13, 3, @start_order_id + 7, 5, 'Chả giò tôm thịt ngon! Vỏ giòn, nhân đầy đặn.', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(13, 4, @start_order_id + 24, 4, 'Ngon nhưng phần hơi ít. Order 2 phần mới đủ.', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY));

-- Product 14: Bánh Xèo (3 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(14, 3, @start_order_id + 8, 5, 'Bánh xèo giòn tan! Nhân đầy đủ, ăn kèm rau sống tuyệt.', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(14, 5, @start_order_id + 40, 5, 'Ngon xuất sắc! Bánh giòn, không bị ngấm dầu.', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY)),
(14, 6, @start_order_id + 52, 4, 'Ngon nhưng hơi nhỏ. Nên thêm phần nhân.', DATE_SUB(NOW(), INTERVAL 16 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY));

-- Product 15: Bánh Cuốn (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(15, 3, @start_order_id + 9, 4, 'Bánh cuốn mềm mịn, nhân thịt ngon. Chấm nước mắm đậm đà.', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(15, 4, @start_order_id + 25, 5, 'Rất ngon! Bánh mỏng, nhân vừa ăn.', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY));

-- Product 16: Xôi Gà (3 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(16, 3, @start_order_id + 10, 5, 'Xôi dẻo, gà thơm ngon. Phần ăn đầy đủ!', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(16, 5, @start_order_id + 41, 4, 'Ngon nhưng xôi hơi khô. Nên thêm nước tương.', DATE_SUB(NOW(), INTERVAL 9 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY)),
(16, 6, @start_order_id + 53, 5, 'Xôi nóng hổi, gà mềm. Cực kỳ ngon!', DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 15 DAY));

-- Product 17: Cháo Lòng (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(17, 3, @start_order_id + 11, 5, 'Cháo lòng đậm đà, lòng heo tươi ngon. Rất đúng vị!', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY));

-- Product 18: Bánh Bao (2 reviews)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(18, 5, @start_order_id + 42, 4, 'Bánh bao xốp mềm, nhân thịt đầy. Ngon!', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(18, 6, @start_order_id + 54, 5, 'Rất ngon! Ăn khi còn nóng càng tuyệt.', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY));

-- Product 19: Sủi Cảo (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(19, 4, @start_order_id + 26, 5, 'Sủi cảo tôm thịt ngon! Nước dùng ngọt thanh.', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY));

-- Product 20: Hoành Thánh (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(20, 6, @start_order_id + 55, 5, 'Hoành thánh chiên giòn rụm! Chấm tương ớt ngon.', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Product 21: Nước Ép Cam (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(21, 4, @start_order_id + 27, 4, 'Nước cam tươi ngon. Tuy nhiên hơi ít.', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY));

-- Product 22: Nước Chanh (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(22, 5, @start_order_id + 43, 5, 'Nước chanh tươi mát, vị chua ngọt hài hòa!', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY));

-- Product 23: Trà Đá (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(23, 3, @start_order_id + 12, 5, 'Trà đá giải khát tuyệt vời! Giá rẻ nữa.', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY));

-- Product 24: Sữa Đậu Nành (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(24, 6, @start_order_id + 56, 4, 'Sữa đậu nành đậm đà. Tốt cho sức khỏe.', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY));

-- Product 25: Nước Dừa (1 review)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(25, 6, @start_order_id + 57, 5, 'Nước dừa tươi ngon! Giải nhiệt tuyệt vời.', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY));

-- Một số review không có comment (chỉ rating)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(26, 5, @start_order_id + 44, 5, NULL, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(27, 4, @start_order_id + 28, 4, NULL, DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),
(28, 6, @start_order_id + 58, 5, NULL, DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY));

-- Một số review tiêu cực (để có tính chân thực)
INSERT INTO product_reviews (product_id, user_id, order_id, rating, comment, created_at, updated_at) VALUES
(1, 3, @start_order_id + 13, 2, 'Đồ ăn nguội khi giao đến. Chất lượng không như mong đợi.', DATE_SUB(NOW(), INTERVAL 16 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY)),
(5, 4, @start_order_id + 29, 1, 'Thất vọng! Trà sữa quá ngọt và giao hàng lâu. Sẽ không order lại.', DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY));


SELECT 
    p.id,
    p.name,
    COUNT(pr.id) as review_count,
    ROUND(AVG(pr.rating), 1) as avg_rating
FROM products p
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY p.id, p.name
HAVING review_count > 0
ORDER BY review_count DESC, avg_rating DESC;

-- Phân bố rating
SELECT 
    rating,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM product_reviews), 1) as percentage
FROM product_reviews
GROUP BY rating
ORDER BY rating DESC;

-- Review mới nhất
SELECT 
    pr.id,
    p.name as product_name,
    u.full_name as reviewer,
    pr.rating,
    LEFT(pr.comment, 50) as comment_preview,
    pr.created_at
FROM product_reviews pr
JOIN products p ON pr.product_id = p.id
JOIN users u ON pr.user_id = u.id
ORDER BY pr.created_at DESC
LIMIT 10;

SELECT 'Reviews created successfully!' as message;
SELECT COUNT(*) as total_reviews FROM product_reviews;

COMMIT;
