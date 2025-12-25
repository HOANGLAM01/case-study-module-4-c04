package com.fooddelivery.service;

import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.OrderItem;
import com.fooddelivery.entity.Product;
import com.fooddelivery.entity.User;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.OrderItemRepository;
import com.fooddelivery.repository.OrderRepository;
import com.fooddelivery.repository.ProductRepository;
import com.fooddelivery.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ShippingService shippingService;

    public Order createOrder(Long userId, String shippingAddress, String shippingPhone,
                            String couponCode, Set<OrderItemRequest> items) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        // Create order
        Order order = Order.builder()
                .user(user)
                .shippingAddress(shippingAddress)
                .shippingPhone(shippingPhone)
                .couponCode(couponCode)
                .status(Order.OrderStatus.PENDING)
                .build();

        // Add items
        BigDecimal totalAmount = BigDecimal.ZERO;
        Set<OrderItem> orderItems = new HashSet<>();

        for (OrderItemRequest itemRequest : items) {
            Product product = productRepository.findById(itemRequest.productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product", itemRequest.productId));

            if (product.getQuantity() < itemRequest.quantity) {
                throw new BusinessException("Product not available in requested quantity");
            }

            // Deduct inventory when order is created
            product.setQuantity(product.getQuantity() - itemRequest.quantity);
            productRepository.save(product);
            log.info("Product {} inventory reduced by {}. New quantity: {}", 
                    product.getId(), itemRequest.quantity, product.getQuantity());

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemRequest.quantity)
                    .price(product.getPrice())
                    .customization(itemRequest.customization)
                    .toppingDetails(itemRequest.toppingDetails)
                    .build();

            orderItems.add(orderItem);
            totalAmount = totalAmount.add(product.getPrice().multiply(BigDecimal.valueOf(itemRequest.quantity)));
        }

        order.setItems(orderItems);

        // Calculate shipping fee
        BigDecimal shippingFee = shippingService.calculateShippingFee(shippingAddress);
        order.setShippingFee(shippingFee);

        // Calculate total
        order.setTotalAmount(totalAmount.add(shippingFee));

        order = orderRepository.save(order);
        log.info("Order created: {} for user: {}", order.getId(), user.getEmail());

        return order;
    }

    public Page<Order> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable);
    }

    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    public Order getOrderById(Long orderId) {
        return orderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
    }

    public Order updateOrderStatus(Long orderId, Order.OrderStatus newStatus) {
        Order order = getOrderById(orderId);
        order.setStatus(newStatus);
        order = orderRepository.save(order);
        log.info("Order status updated: {} -> {}", orderId, newStatus);
        return order;
    }

    public Order cancelOrder(Long orderId) {
        Order order = getOrderById(orderId);
        if (order.getStatus() == Order.OrderStatus.DELIVERED || order.getStatus() == Order.OrderStatus.CANCELLED) {
            throw new BusinessException("Cannot cancel order in current status");
        }
        
        // Restore inventory when order is cancelled
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setQuantity(product.getQuantity() + item.getQuantity());
            productRepository.save(product);
            log.info("Product {} inventory restored by {}. New quantity: {}", 
                    product.getId(), item.getQuantity(), product.getQuantity());
        }
        
        order.setStatus(Order.OrderStatus.CANCELLED);
        order = orderRepository.save(order);
        log.info("Order cancelled: {}", orderId);
        return order;
    }

    public static class OrderItemRequest {
        public Long productId;
        public Integer quantity;
        public String customization;
        public String toppingDetails;
    }
}
