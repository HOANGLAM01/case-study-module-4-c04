package com.fooddelivery.repository;

import com.fooddelivery.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByActiveTrueAndCategoryId(Long categoryId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true " +
            "AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Product> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true " +
            "AND (:categoryId IS NULL OR p.category.id = :categoryId) " +
            "AND (:minPrice IS NULL OR p.price >= :minPrice) " +
            "AND (:maxPrice IS NULL OR p.price <= :maxPrice)")
    Page<Product> findByFilters(@Param("categoryId") Long categoryId,
                                 @Param("minPrice") java.math.BigDecimal minPrice,
                                 @Param("maxPrice") java.math.BigDecimal maxPrice,
                                 Pageable pageable);

    List<Product> findTop5ByActiveTrueOrderByIdDesc();
    
    // Get recommendations - products from same category, excluding given productId
    @Query("SELECT p FROM Product p WHERE p.active = true " +
            "AND p.category.id = :categoryId " +
            "AND p.id != :productId " +
            "ORDER BY p.id DESC")
    List<Product> findRecommendationsByCategoryId(@Param("categoryId") Long categoryId, 
                                                    @Param("productId") Long productId, 
                                                    Pageable pageable);
    
    // Get complementary recommendations - products from specific categories (e.g., drinks, sides)
    @Query("SELECT p FROM Product p WHERE p.active = true " +
            "AND p.category.id IN :categoryIds " +
            "ORDER BY p.id DESC")
    List<Product> findRecommendationsByCategoryIds(@Param("categoryIds") List<Long> categoryIds, 
                                                     Pageable pageable);
}
