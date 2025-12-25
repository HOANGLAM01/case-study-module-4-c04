package com.fooddelivery.service;

import com.fooddelivery.dto.request.CreateReviewRequest;
import com.fooddelivery.dto.response.ProductReviewSummary;
import com.fooddelivery.dto.response.ReviewResponse;
import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.Product;
import com.fooddelivery.entity.Review;
import com.fooddelivery.entity.User;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.OrderRepository;
import com.fooddelivery.repository.ProductRepository;
import com.fooddelivery.repository.ReviewRepository;
import com.fooddelivery.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public ReviewResponse createReview(Long userId, CreateReviewRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", request.getProductId()));

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order", request.getOrderId()));

        // Verify that the order belongs to the user
        if (!order.getUser().getId().equals(userId)) {
            throw new BusinessException("You can only review products from your own orders");
        }

        // Verify that the order is delivered
        if (order.getStatus() != Order.OrderStatus.DELIVERED) {
            throw new BusinessException("You can only review products from delivered orders");
        }

        // Verify that the product was in the order
        boolean productInOrder = order.getItems().stream()
                .anyMatch(item -> item.getProduct().getId().equals(request.getProductId()));
        
        if (!productInOrder) {
            throw new BusinessException("This product was not in your order");
        }

        // Check if review already exists
        if (reviewRepository.existsByProductIdAndOrderId(request.getProductId(), request.getOrderId())) {
            throw new BusinessException("You have already reviewed this product for this order");
        }

        Review review = Review.builder()
                .product(product)
                .user(user)
                .order(order)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        review = reviewRepository.save(review);
        log.info("Review created: {} for product: {} by user: {}", review.getId(), product.getId(), user.getEmail());

        return ReviewResponse.from(review);
    }

    public ReviewResponse updateReview(Long reviewId, Long userId, CreateReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));

        // Verify that the review belongs to the user
        if (!review.getUser().getId().equals(userId)) {
            throw new BusinessException("You can only update your own reviews");
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        review = reviewRepository.save(review);
        log.info("Review updated: {} for product: {} by user: {}", review.getId(), 
                review.getProduct().getId(), review.getUser().getEmail());

        return ReviewResponse.from(review);
    }

    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));

        // Verify that the review belongs to the user
        if (!review.getUser().getId().equals(userId)) {
            throw new BusinessException("You can only delete your own reviews");
        }

        reviewRepository.delete(review);
        log.info("Review deleted: {} for product: {} by user: {}", reviewId, 
                review.getProduct().getId(), review.getUser().getEmail());
    }

    public Page<ReviewResponse> getProductReviews(Long productId, Pageable pageable) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId, pageable)
                .map(ReviewResponse::from);
    }

    public List<ReviewResponse> getProductReviewsList(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(ReviewResponse::from)
                .collect(Collectors.toList());
    }

    public Page<ReviewResponse> getUserReviews(Long userId, Pageable pageable) {
        return reviewRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(ReviewResponse::from);
    }

    public ReviewResponse getReviewById(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));
        return ReviewResponse.from(review);
    }

    public ProductReviewSummary getProductReviewSummary(Long productId) {
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        
        long total = reviews.size();
        double averageRating = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        long fiveStar = reviews.stream().filter(r -> r.getRating() == 5).count();
        long fourStar = reviews.stream().filter(r -> r.getRating() == 4).count();
        long threeStar = reviews.stream().filter(r -> r.getRating() == 3).count();
        long twoStar = reviews.stream().filter(r -> r.getRating() == 2).count();
        long oneStar = reviews.stream().filter(r -> r.getRating() == 1).count();

        return ProductReviewSummary.builder()
                .productId(productId)
                .averageRating(Math.round(averageRating * 10.0) / 10.0) // Round to 1 decimal
                .totalReviews(total)
                .fiveStarCount(fiveStar)
                .fourStarCount(fourStar)
                .threeStarCount(threeStar)
                .twoStarCount(twoStar)
                .oneStarCount(oneStar)
                .build();
    }

    public boolean canUserReviewProduct(Long userId, Long productId, Long orderId) {
        // Check if already reviewed
        if (reviewRepository.existsByProductIdAndOrderId(productId, orderId)) {
            return false;
        }

        // Check if order exists and is delivered
        Order order = orderRepository.findById(orderId)
                .orElse(null);
        
        if (order == null || !order.getUser().getId().equals(userId)) {
            return false;
        }

        if (order.getStatus() != Order.OrderStatus.DELIVERED) {
            return false;
        }

        // Check if product was in the order
        return order.getItems().stream()
                .anyMatch(item -> item.getProduct().getId().equals(productId));
    }
}

