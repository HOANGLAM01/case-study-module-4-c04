package com.fooddelivery.service;

import com.fooddelivery.entity.Product;
import com.fooddelivery.entity.User;
import com.fooddelivery.entity.UserFavorite;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.ProductRepository;
import com.fooddelivery.repository.UserFavoriteRepository;
import com.fooddelivery.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class UserFavoriteService {

    private final UserFavoriteRepository userFavoriteRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public List<Product> getUserFavorites(Long userId) {
        List<UserFavorite> favorites = userFavoriteRepository.findByUserId(userId);
        return favorites.stream()
                .map(UserFavorite::getProduct)
                .collect(Collectors.toList());
    }

    public UserFavorite addFavorite(Long userId, Long productId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        // Check if already favorited - if so, just return existing
        if (userFavoriteRepository.existsByUserIdAndProductId(userId, productId)) {
            log.info("Product {} already in favorites for user {}, returning existing", productId, userId);
            return userFavoriteRepository.findByUserIdAndProductId(userId, productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Favorite not found"));
        }

        UserFavorite favorite = UserFavorite.builder()
                .user(user)
                .product(product)
                .build();

        favorite = userFavoriteRepository.save(favorite);
        log.info("User {} added product {} to favorites", userId, productId);
        
        return favorite;
    }

    public void removeFavorite(Long userId, Long productId) {
        // Just try to delete, don't throw error if not found
        try {
            if (userFavoriteRepository.existsByUserIdAndProductId(userId, productId)) {
                userFavoriteRepository.deleteByUserIdAndProductId(userId, productId);
                log.info("User {} removed product {} from favorites", userId, productId);
            } else {
                log.info("Product {} not in favorites for user {}, nothing to remove", productId, userId);
            }
        } catch (Exception e) {
            log.error("Error removing favorite: {}", e.getMessage());
        }
    }

    public boolean isFavorite(Long userId, Long productId) {
        return userFavoriteRepository.existsByUserIdAndProductId(userId, productId);
    }
}

