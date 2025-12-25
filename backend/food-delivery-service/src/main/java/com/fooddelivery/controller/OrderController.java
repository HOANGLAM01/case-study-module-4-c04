package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.dto.PageResponse;
import com.fooddelivery.dto.response.OrderResponse;
import com.fooddelivery.entity.Order;
import com.fooddelivery.repository.ReviewRepository;
import com.fooddelivery.security.CustomUserDetailsService;
import com.fooddelivery.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.Set;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class OrderController {

    private final OrderService orderService;
    private final ReviewRepository reviewRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            Authentication authentication,
            @RequestBody CreateOrderRequest request) {
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        Set<OrderService.OrderItemRequest> items = new HashSet<>();
        for (var itemDto : request.items) {
            var item = new OrderService.OrderItemRequest();
            item.productId = itemDto.productId;
            item.quantity = itemDto.quantity;
            item.customization = itemDto.customization;
            item.toppingDetails = itemDto.toppingDetails;
            items.add(item);
        }

        var order = orderService.createOrder(
                principal.getUser().getId(),
                request.shippingAddress,
                request.shippingPhone,
                request.couponCode,
                items);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(OrderResponse.from(order), "Order created successfully"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getUserOrders(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        Pageable pageable = PageRequest.of(page, size);
        Page<OrderResponse> orders = orderService.getUserOrders(principal.getUser().getId(), pageable)
                .map(order -> {
                    OrderResponse response = OrderResponse.from(order);
                    // Set hasReviewed for each item
                    if (response.getItems() != null) {
                        for (OrderResponse.OrderItemResponse item : response.getItems()) {
                            if (item.getProduct() != null) {
                                boolean hasReviewed = reviewRepository.existsByProductIdAndOrderId(
                                    item.getProduct().getId(), 
                                    order.getId()
                                );
                                item.setHasReviewed(hasReviewed);
                            }
                        }
                    }
                    return response;
                });

        return ResponseEntity.ok(ApiResponse.success(PageResponse.fromPage(orders)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(@PathVariable Long id) {
        var order = orderService.getOrderById(id);
        return ResponseEntity.ok(ApiResponse.success(OrderResponse.from(order)));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(@PathVariable Long id) {
        var order = orderService.cancelOrder(id);
        return ResponseEntity.ok(ApiResponse.success(OrderResponse.from(order), "Order cancelled successfully"));
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String[] sort) {
        Pageable pageable = PageRequest.of(page, size, 
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Order.desc("createdAt")
            ));
        Page<OrderResponse> orders = orderService.getAllOrders(pageable)
                .map(OrderResponse::from);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.fromPage(orders)));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam Order.OrderStatus status) {
        var order = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success(OrderResponse.from(order), "Order status updated"));
    }

    @PostMapping("/admin/create")
    public ResponseEntity<ApiResponse<OrderResponse>> createOrderByAdmin(
            @RequestBody CreateOrderByAdminRequest request) {
        Set<OrderService.OrderItemRequest> items = new HashSet<>();
        for (var itemDto : request.items) {
            var item = new OrderService.OrderItemRequest();
            item.productId = itemDto.productId;
            item.quantity = itemDto.quantity;
            item.customization = itemDto.customization;
            item.toppingDetails = itemDto.toppingDetails;
            items.add(item);
        }

        var order = orderService.createOrder(
                request.userId,
                request.shippingAddress,
                request.shippingPhone,
                request.couponCode,
                items);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(OrderResponse.from(order), "Order created by admin successfully"));
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateOrderRequest {
        public String shippingAddress;
        public String shippingPhone;
        public String couponCode;
        public java.util.List<OrderItemDto> items;

        @Data
        @NoArgsConstructor
        @AllArgsConstructor
        public static class OrderItemDto {
            public Long productId;
            public Integer quantity;
            public String customization;
            public String toppingDetails;
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateOrderByAdminRequest {
        public Long userId;
        public String shippingAddress;
        public String shippingPhone;
        public String couponCode;
        public java.util.List<CreateOrderRequest.OrderItemDto> items;
    }
}
