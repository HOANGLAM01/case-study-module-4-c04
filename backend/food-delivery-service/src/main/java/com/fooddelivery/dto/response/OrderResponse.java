package com.fooddelivery.dto.response;

import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.OrderItem;
import com.fooddelivery.entity.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private OrderStatus status;
    private String shippingAddress;
    private String shippingPhone;
    private String couponCode;
    private BigDecimal shippingFee;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private UserSummary user;
    private List<OrderItemResponse> items;
    private PaymentSummary payment;

    public static OrderResponse from(Order order) {
        if (order == null) {
            return null;
        }
        return OrderResponse.builder()
                .id(order.getId())
                .status(OrderStatus.from(order.getStatus()))
                .shippingAddress(order.getShippingAddress())
                .shippingPhone(order.getShippingPhone())
                .couponCode(order.getCouponCode())
                .shippingFee(order.getShippingFee())
                .discountAmount(order.getDiscountAmount())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .user(UserSummary.from(order.getUser()))
                .items(order.getItems() == null
                        ? List.of()
                        : order.getItems().stream()
                                .map(OrderItemResponse::from)
                                .collect(Collectors.toList()))
                .payment(PaymentSummary.from(order.getPayment()))
                .build();
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserSummary {
        private Long id;
        private String email;
        private String fullName;
        private String phone;
        private String address;

        public static UserSummary from(com.fooddelivery.entity.User user) {
            if (user == null) {
                return null;
            }
            return UserSummary.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .fullName(user.getFullName())
                    .phone(user.getPhone())
                    .address(user.getAddress())
                    .build();
        }
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemResponse {
        private Long id;
        private Integer quantity;
        private BigDecimal price;
        private String customization;
        private String toppingDetails;
        private ProductSummary product;
        private Boolean hasReviewed; // Đã đánh giá chưa

        public static OrderItemResponse from(OrderItem item) {
            if (item == null) {
                return null;
            }
            return OrderItemResponse.builder()
                    .id(item.getId())
                    .quantity(item.getQuantity())
                    .price(item.getPrice())
                    .customization(item.getCustomization())
                    .toppingDetails(item.getToppingDetails())
                    .product(ProductSummary.from(item.getProduct()))
                    .hasReviewed(false) // Default, will be set by service
                    .build();
        }
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductSummary {
        private Long id;
        private String name;
        private String description;
        private BigDecimal price;
        private String imageUrl;
        private CategorySummary category;

        public static ProductSummary from(Product product) {
            if (product == null) {
                return null;
            }
            return ProductSummary.builder()
                    .id(product.getId())
                    .name(product.getName())
                    .description(product.getDescription())
                    .price(product.getPrice())
                    .imageUrl(product.getImageUrl())
                    .category(CategorySummary.from(product.getCategory()))
                    .build();
        }
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategorySummary {
        private Long id;
        private String name;
        private String description;
        private String imageUrl;

        public static CategorySummary from(com.fooddelivery.entity.Category category) {
            if (category == null) {
                return null;
            }
            return CategorySummary.builder()
                    .id(category.getId())
                    .name(category.getName())
                    .description(category.getDescription())
                    .imageUrl(category.getImageUrl())
                    .build();
        }
    }

    public enum OrderStatus {
        PENDING,
        CONFIRMED,
        PREPARING,
        OUT_FOR_DELIVERY,
        DELIVERED,
        CANCELLED;

        public static OrderStatus from(Order.OrderStatus status) {
            if (status == null) {
                return null;
            }
            return switch (status) {
                case PENDING -> PENDING;
                case CONFIRMED -> CONFIRMED;
                case PREPARING -> PREPARING;
                case OUT_FOR_DELIVERY -> OUT_FOR_DELIVERY;
                case DELIVERED -> DELIVERED;
                case CANCELLED -> CANCELLED;
            };
        }
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PaymentSummary {
        private Long id;
        private String paymentMethod;
        private String status;
        private BigDecimal amount;
        private String transactionId;
        private LocalDateTime paidAt;

        public static PaymentSummary from(com.fooddelivery.entity.Payment payment) {
            if (payment == null) {
                return null;
            }
            return PaymentSummary.builder()
                    .id(payment.getId())
                    .paymentMethod(payment.getPaymentMethod() != null ? payment.getPaymentMethod().name() : null)
                    .status(payment.getStatus() != null ? payment.getStatus().name() : null)
                    .amount(payment.getAmount())
                    .transactionId(payment.getTransactionId())
                    .paidAt(payment.getPaidAt())
                    .build();
        }
    }
}
