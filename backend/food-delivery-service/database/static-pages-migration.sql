-- Create static_pages table
CREATE TABLE IF NOT EXISTS static_pages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(255) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    meta_description VARCHAR(500),
    meta_keywords VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_active (active),
    INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample static pages
INSERT INTO static_pages (slug, title, content, meta_description, meta_keywords, active, display_order) VALUES
('about-us', 'Về Chúng Tôi', 
'<h2>Chào mừng đến với Food Delivery</h2>
<p>Chúng tôi là nền tảng giao đồ ăn hàng đầu, mang đến cho bạn những món ăn ngon từ các nhà hàng uy tín.</p>

<h3>Sứ Mệnh</h3>
<p>Sứ mệnh của chúng tôi là kết nối người dùng với những món ăn yêu thích một cách nhanh chóng, tiện lợi và đáng tin cậy nhất.</p>

<h3>Tầm Nhìn</h3>
<p>Trở thành nền tảng giao đồ ăn số 1 tại Việt Nam, mang đến trải nghiệm tuyệt vời cho khách hàng và đối tác.</p>

<h3>Giá Trị Cốt Lõi</h3>
<ul>
<li><strong>Chất lượng:</strong> Cam kết mang đến những món ăn chất lượng cao nhất</li>
<li><strong>Tốc độ:</strong> Giao hàng nhanh chóng, đúng giờ</li>
<li><strong>Tin cậy:</strong> Đảm bảo an toàn vệ sinh thực phẩm</li>
<li><strong>Khách hàng là trung tâm:</strong> Luôn lắng nghe và phục vụ tận tâm</li>
</ul>

<h3>Đội Ngũ</h3>
<p>Chúng tôi có đội ngũ nhân viên chuyên nghiệp, nhiệt tình và tận tâm, luôn sẵn sàng phục vụ bạn 24/7.</p>',
'Tìm hiểu về Food Delivery - nền tảng giao đồ ăn hàng đầu Việt Nam',
'về chúng tôi, food delivery, giao đồ ăn, giới thiệu',
TRUE, 1),

('contact', 'Liên Hệ', 
'<h2>Liên Hệ Với Chúng Tôi</h2>
<p>Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy liên hệ với chúng tôi qua các kênh sau:</p>

<h3>Thông Tin Liên Hệ</h3>
<ul>
<li><strong>Địa chỉ:</strong> 41A Phú Diễn, Bắc Từ Liêm, Hà Nội</li>
<li><strong>Hotline:</strong> 1900 1234 (24/7)</li>
<li><strong>Email:</strong> support@fooddelivery.com</li>
<li><strong>Website:</strong> www.fooddelivery.com</li>
</ul>

<h3>Giờ Làm Việc</h3>
<p>Chúng tôi phục vụ 24/7 để đáp ứng mọi nhu cầu của bạn.</p>

<h3>Mạng Xã Hội</h3>
<ul>
<li><strong>Facebook:</strong> fb.com/fooddelivery</li>
<li><strong>Instagram:</strong> @fooddelivery</li>
<li><strong>Twitter:</strong> @fooddelivery</li>
</ul>

<h3>Gửi Tin Nhắn</h3>
<p>Bạn cũng có thể gửi tin nhắn trực tiếp cho chúng tôi qua chatbot trên website hoặc ứng dụng di động.</p>',
'Liên hệ với Food Delivery - Hotline 1900 1234',
'liên hệ, hỗ trợ, hotline, food delivery',
TRUE, 2),

('privacy-policy', 'Chính Sách Bảo Mật', 
'<h2>Chính Sách Bảo Mật</h2>
<p><em>Cập nhật lần cuối: ' || CURDATE() || '</em></p>

<h3>1. Thu Thập Thông Tin</h3>
<p>Chúng tôi thu thập các thông tin sau:</p>
<ul>
<li>Thông tin cá nhân: họ tên, số điện thoại, email, địa chỉ</li>
<li>Thông tin đơn hàng và lịch sử mua hàng</li>
<li>Thông tin thanh toán (được mã hóa và bảo mật)</li>
<li>Thông tin thiết bị và địa chỉ IP</li>
</ul>

<h3>2. Sử Dụng Thông Tin</h3>
<p>Thông tin của bạn được sử dụng để:</p>
<ul>
<li>Xử lý và giao đơn hàng</li>
<li>Cải thiện dịch vụ và trải nghiệm người dùng</li>
<li>Gửi thông báo về đơn hàng và khuyến mãi</li>
<li>Hỗ trợ khách hàng</li>
</ul>

<h3>3. Bảo Mật Thông Tin</h3>
<p>Chúng tôi cam kết bảo mật thông tin của bạn bằng các biện pháp:</p>
<ul>
<li>Mã hóa dữ liệu SSL/TLS</li>
<li>Hệ thống bảo mật đa lớp</li>
<li>Kiểm soát truy cập nghiêm ngặt</li>
<li>Tuân thủ các tiêu chuẩn bảo mật quốc tế</li>
</ul>

<h3>4. Chia Sẻ Thông Tin</h3>
<p>Chúng tôi không bán hoặc chia sẻ thông tin cá nhân của bạn cho bên thứ ba, ngoại trừ:</p>
<ul>
<li>Đối tác giao hàng (chỉ thông tin cần thiết)</li>
<li>Nhà hàng đối tác (chỉ thông tin đơn hàng)</li>
<li>Khi có yêu cầu từ cơ quan pháp luật</li>
</ul>

<h3>5. Quyền Của Bạn</h3>
<p>Bạn có quyền:</p>
<ul>
<li>Truy cập và chỉnh sửa thông tin cá nhân</li>
<li>Yêu cầu xóa tài khoản và dữ liệu</li>
<li>Từ chối nhận email marketing</li>
<li>Khiếu nại về việc xử lý dữ liệu</li>
</ul>

<h3>6. Liên Hệ</h3>
<p>Nếu có câu hỏi về chính sách bảo mật, vui lòng liên hệ: privacy@fooddelivery.com</p>',
'Chính sách bảo mật thông tin khách hàng của Food Delivery',
'chính sách bảo mật, privacy policy, bảo vệ thông tin',
TRUE, 3),

('terms-of-service', 'Điều Khoản Sử Dụng', 
'<h2>Điều Khoản Sử Dụng</h2>
<p><em>Cập nhật lần cuối: ' || CURDATE() || '</em></p>

<h3>1. Chấp Nhận Điều Khoản</h3>
<p>Bằng việc sử dụng dịch vụ của chúng tôi, bạn đồng ý với các điều khoản sau đây.</p>

<h3>2. Tài Khoản Người Dùng</h3>
<ul>
<li>Bạn phải cung cấp thông tin chính xác khi đăng ký</li>
<li>Bạn chịu trách nhiệm bảo mật tài khoản của mình</li>
<li>Không được chia sẻ tài khoản cho người khác</li>
<li>Thông báo ngay nếu phát hiện truy cập trái phép</li>
</ul>

<h3>3. Đặt Hàng và Thanh Toán</h3>
<ul>
<li>Đơn hàng chỉ được xác nhận sau khi thanh toán thành công</li>
<li>Giá cả có thể thay đổi mà không cần báo trước</li>
<li>Chúng tôi có quyền từ chối đơn hàng trong một số trường hợp</li>
<li>Khách hàng chịu trách nhiệm về thông tin đặt hàng</li>
</ul>

<h3>4. Giao Hàng</h3>
<ul>
<li>Thời gian giao hàng là ước tính, có thể thay đổi</li>
<li>Khách hàng cần cung cấp địa chỉ chính xác</li>
<li>Phí giao hàng tùy thuộc vào khu vực</li>
<li>Không chịu trách nhiệm về sự chậm trễ do yếu tố bất khả kháng</li>
</ul>

<h3>5. Hủy Đơn và Hoàn Tiền</h3>
<ul>
<li>Có thể hủy đơn trước khi nhà hàng xác nhận</li>
<li>Hoàn tiền trong 5-7 ngày làm việc</li>
<li>Một số trường hợp không được hoàn tiền</li>
<li>Liên hệ hỗ trợ để được tư vấn cụ thể</li>
</ul>

<h3>6. Hành Vi Nghiêm Cấm</h3>
<ul>
<li>Sử dụng dịch vụ cho mục đích bất hợp pháp</li>
<li>Gian lận, lừa đảo</li>
<li>Spam, quấy rối người khác</li>
<li>Tấn công hệ thống hoặc cố gắng truy cập trái phép</li>
</ul>

<h3>7. Giới Hạn Trách Nhiệm</h3>
<p>Chúng tôi không chịu trách nhiệm về:</p>
<ul>
<li>Chất lượng món ăn từ nhà hàng đối tác</li>
<li>Thiệt hại gián tiếp do sử dụng dịch vụ</li>
<li>Gián đoạn dịch vụ do bảo trì hoặc sự cố kỹ thuật</li>
</ul>

<h3>8. Thay Đổi Điều Khoản</h3>
<p>Chúng tôi có quyền thay đổi điều khoản bất cứ lúc nào. Việc tiếp tục sử dụng dịch vụ đồng nghĩa với việc chấp nhận các thay đổi.</p>

<h3>9. Liên Hệ</h3>
<p>Nếu có thắc mắc về điều khoản, vui lòng liên hệ: legal@fooddelivery.com</p>',
'Điều khoản sử dụng dịch vụ Food Delivery',
'điều khoản, terms of service, quy định sử dụng',
TRUE, 4),

('shipping-policy', 'Chính Sách Giao Hàng', 
'<h2>Chính Sách Giao Hàng</h2>

<h3>1. Khu Vực Giao Hàng</h3>
<p>Chúng tôi hiện đang giao hàng tại các khu vực sau:</p>
<ul>
<li>Toàn bộ nội thành Hà Nội</li>
<li>Các quận: Ba Đình, Hoàn Kiếm, Đống Đa, Hai Bà Trưng, Cầu Giấy, Tây Hồ, Thanh Xuân</li>
<li>Các huyện ngoại thành (phí giao hàng có thể cao hơn)</li>
</ul>

<h3>2. Thời Gian Giao Hàng</h3>
<ul>
<li><strong>Dưới 2km:</strong> 20-30 phút</li>
<li><strong>2-5km:</strong> 30-40 phút</li>
<li><strong>5-10km:</strong> 40-50 phút</li>
<li><strong>Trên 10km:</strong> 50-60 phút</li>
<li><strong>Giờ cao điểm:</strong> Có thể chậm hơn 10-15 phút</li>
<li><strong>Thời tiết xấu:</strong> Có thể chậm hơn 15-30 phút</li>
</ul>

<h3>3. Phí Giao Hàng</h3>
<table border="1" cellpadding="10">
<tr>
<th>Khoảng Cách</th>
<th>Phí Giao Hàng</th>
</tr>
<tr>
<td>Dưới 2km</td>
<td>15,000đ</td>
</tr>
<tr>
<td>2-5km</td>
<td>20,000đ</td>
</tr>
<tr>
<td>5-10km</td>
<td>30,000đ</td>
</tr>
<tr>
<td>Trên 10km</td>
<td>40,000đ</td>
</tr>
</table>

<h3>4. Miễn Phí Giao Hàng</h3>
<p>Áp dụng cho đơn hàng:</p>
<ul>
<li>Từ 200,000đ trong bán kính 5km</li>
<li>Từ 300,000đ trong bán kính 10km</li>
<li>Các chương trình khuyến mãi đặc biệt</li>
</ul>

<h3>5. Theo Dõi Đơn Hàng</h3>
<p>Bạn có thể theo dõi đơn hàng realtime qua:</p>
<ul>
<li>Ứng dụng di động</li>
<li>Website</li>
<li>SMS thông báo</li>
</ul>

<h3>6. Lưu Ý Khi Nhận Hàng</h3>
<ul>
<li>Kiểm tra kỹ đơn hàng trước khi nhận</li>
<li>Báo ngay nếu có sai sót</li>
<li>Giữ hóa đơn để khiếu nại nếu cần</li>
<li>Đánh giá dịch vụ để giúp chúng tôi cải thiện</li>
</ul>

<h3>7. Liên Hệ Hỗ Trợ</h3>
<p>Nếu có vấn đề về giao hàng, vui lòng liên hệ:</p>
<ul>
<li><strong>Hotline:</strong> 1900 1234</li>
<li><strong>Email:</strong> delivery@fooddelivery.com</li>
</ul>',
'Chính sách giao hàng của Food Delivery - Giao nhanh trong 30-45 phút',
'chính sách giao hàng, shipping policy, phí giao hàng',
TRUE, 5);

