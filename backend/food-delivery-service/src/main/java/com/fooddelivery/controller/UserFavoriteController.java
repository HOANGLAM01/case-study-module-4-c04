package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.entity.Product;
import com.fooddelivery.security.CustomUserDetailsService;
import com.fooddelivery.service.UserFavoriteService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1/favorites")
@RequiredArgsConstructor
public class UserFavoriteController {

    private final UserFavoriteService userFavoriteService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductSimpleDto>>> getMyFavorites(Authentication authentication) {
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        Long userId = principal.getUser().getId();
        
        List<Product> favorites = userFavoriteService.getUserFavorites(userId);
        
        // Convert to simple DTOs to avoid serialization issues
        List<ProductSimpleDto> dtos = favorites.stream()
                .map(ProductSimpleDto::fromEntity)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<String>> addFavorite(
            @PathVariable Long productId,
            Authentication authentication) {
        
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        Long userId = principal.getUser().getId();
        
        userFavoriteService.addFavorite(userId, productId);
        
        return ResponseEntity.ok(ApiResponse.success("Đã thêm vào yêu thích!"));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<String>> removeFavorite(
            @PathVariable Long productId,
            Authentication authentication) {
        
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        Long userId = principal.getUser().getId();
        
        userFavoriteService.removeFavorite(userId, productId);
        
        return ResponseEntity.ok(ApiResponse.success("Đã xóa khỏi yêu thích!"));
    }

    @GetMapping("/check/{productId}")
    public ResponseEntity<ApiResponse<Boolean>> checkFavorite(
            @PathVariable Long productId,
            Authentication authentication) {
        
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        Long userId = principal.getUser().getId();
        
        boolean isFavorite = userFavoriteService.isFavorite(userId, productId);
        
        return ResponseEntity.ok(ApiResponse.success(isFavorite));
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductSimpleDto {
        private Long id;
        private String name;
        private String description;
        private BigDecimal price;
        private String imageUrl;
        private Boolean active;
        
        public static ProductSimpleDto fromEntity(Product product) {
            return ProductSimpleDto.builder()
                    .id(product.getId())
                    .name(product.getName())
                    .description(product.getDescription())
                    .price(product.getPrice())
                    .imageUrl(product.getImageUrl())
                    .active(product.getActive())
                    .build();
        }
    }
}

