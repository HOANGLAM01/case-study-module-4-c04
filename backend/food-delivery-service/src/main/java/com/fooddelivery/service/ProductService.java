package com.fooddelivery.service;

import com.fooddelivery.dto.request.CreateProductRequest;
import com.fooddelivery.dto.response.CategoryDto;
import com.fooddelivery.dto.response.ProductDto;
import com.fooddelivery.entity.Category;
import com.fooddelivery.entity.Product;
import com.fooddelivery.entity.ProductTopping;
import com.fooddelivery.entity.Topping;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.CategoryRepository;
import com.fooddelivery.repository.ProductRepository;
import com.fooddelivery.repository.ToppingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ToppingRepository toppingRepository;
    private final FileStorageService fileStorageService;

    @Cacheable(value = "categories", unless = "#result == null")
    public List<CategoryDto> getAllCategories() {
        log.info("Fetching all categories");
        return categoryRepository.findAll().stream()
                .map(this::mapCategoryToDto)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "category", key = "#id", unless = "#result == null")
    public CategoryDto getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
        return mapCategoryToDto(category);
    }

    @Cacheable(value = "products", key = "#categoryId + '-' + #pageable.pageNumber + '-' + #pageable.pageSize", unless = "#result == null")
    public Page<ProductDto> getProductsByCategory(Long categoryId, Pageable pageable) {
        log.info("Fetching products for category: {}", categoryId);
        return productRepository.findByActiveTrueAndCategoryId(categoryId, pageable)
                .map(this::mapProductToDto);
    }

    @Cacheable(value = "searchProducts", key = "#keyword + '-' + #pageable.pageNumber + '-' + #pageable.pageSize", unless = "#result == null")
    public Page<ProductDto> searchProducts(String keyword, Pageable pageable) {
        log.info("Searching products with keyword: {}", keyword);
        return productRepository.searchByKeyword(keyword, pageable)
                .map(this::mapProductToDto);
    }

    public Page<ProductDto> filterProducts(Long categoryId, BigDecimal minPrice, 
                                           BigDecimal maxPrice, Pageable pageable) {
        log.info("Filtering products - category: {}, price range: {} - {}", categoryId, minPrice, maxPrice);
        return productRepository.findByFilters(categoryId, minPrice, maxPrice, pageable)
                .map(this::mapProductToDto);
    }

    @Cacheable(value = "topProducts", unless = "#result == null")
    public List<ProductDto> getTopProducts() {
        log.info("Fetching top products");
        return productRepository.findTop5ByActiveTrueOrderByIdDesc().stream()
                .map(this::mapProductToDto)
                .collect(Collectors.toList());
    }

    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        return mapProductToDto(product);
    }
    
    /**
     * Get product recommendations based on a product
     * Returns products from same category (similar items) + complementary items (drinks, sides)
     */
    public List<ProductDto> getRecommendations(Long productId) {
        log.info("Fetching recommendations for product: {}", productId);
        
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        
        List<ProductDto> recommendations = new java.util.ArrayList<>();
        
        // 1. Get products from same category (max 4)
        if (product.getCategory() != null) {
            List<Product> sameCategoryProducts = productRepository.findRecommendationsByCategoryId(
                product.getCategory().getId(), 
                productId, 
                PageRequest.of(0, 4)
            );
            recommendations.addAll(sameCategoryProducts.stream()
                    .map(this::mapProductToDto)
                    .collect(Collectors.toList()));
        }
        
        // 2. Get complementary products (drinks and snacks) if not already in that category
        Long categoryId = product.getCategory() != null ? product.getCategory().getId() : null;
        // Assuming category IDs: 2=Drinks, 6=Snacks (adjust based on your data)
        List<Long> complementaryCategoryIds = new java.util.ArrayList<>();
        if (categoryId != 2L) complementaryCategoryIds.add(2L); // Đồ Uống
        if (categoryId != 6L) complementaryCategoryIds.add(6L); // Bánh & Snack
        
        if (!complementaryCategoryIds.isEmpty() && recommendations.size() < 8) {
            int remaining = 8 - recommendations.size();
            List<Product> complementaryProducts = productRepository.findRecommendationsByCategoryIds(
                complementaryCategoryIds, 
                PageRequest.of(0, remaining)
            );
            recommendations.addAll(complementaryProducts.stream()
                    .map(this::mapProductToDto)
                    .collect(Collectors.toList()));
        }
        
        log.info("Found {} recommendations for product {}", recommendations.size(), productId);
        return recommendations;
    }

    private ProductDto mapProductToDto(Product product) {
        List<ProductDto.ToppingDto> toppings = product.getToppings().stream()
                .map(pt -> ProductDto.ToppingDto.builder()
                        .id(pt.getTopping().getId())
                        .name(pt.getTopping().getName())
                        .price(pt.getTopping().getPrice())
                        .build())
                .collect(Collectors.toList());

        String imageUrl = fileStorageService.getFileUrl(product.getImageUrl());

        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .imageUrl(imageUrl)
                .quantity(product.getQuantity())
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .active(product.getActive())
                .toppings(toppings)
                .build();
    }

    private CategoryDto mapCategoryToDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .imageUrl(fileStorageService.getFileUrl(category.getImageUrl()))
                .active(category.getActive())
                .build();
    }

    @CacheEvict(value = {"products", "searchProducts", "topProducts"}, allEntries = true)
    public void invalidateProductCache() {
        log.info("Product cache invalidated");
    }

    @CacheEvict(value = {"products", "searchProducts", "topProducts"}, allEntries = true)
    public ProductDto createProduct(CreateProductRequest request) {
        log.info("Creating product: {}", request.getName());
        
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));

        String storedImagePath = fileStorageService.resolveStoredPath(request.getImageUrl());

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .imageUrl(storedImagePath)
                .quantity(request.getQuantity())
                .category(category)
                .active(request.getActive())
                .toppings(new HashSet<>())
                .build();
        
        // Add toppings if provided
        if (request.getToppingIds() != null && !request.getToppingIds().isEmpty()) {
            for (Long toppingId : request.getToppingIds()) {
                Topping topping = toppingRepository.findById(toppingId)
                        .orElseThrow(() -> new ResourceNotFoundException("Topping", toppingId));
                ProductTopping productTopping = ProductTopping.builder()
                        .product(product)
                        .topping(topping)
                        .build();
                product.getToppings().add(productTopping);
            }
        }
        
        Product savedProduct = productRepository.save(product);
        log.info("Product created successfully with id: {}", savedProduct.getId());
        return mapProductToDto(savedProduct);
    }

    @CacheEvict(value = {"products", "searchProducts", "topProducts"}, allEntries = true)
    public ProductDto updateProduct(Long id, CreateProductRequest request) {
        log.info("Updating product: {}", id);
        
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));

        String existingImagePath = product.getImageUrl();
        String updatedImagePath = fileStorageService.resolveStoredPath(request.getImageUrl());

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setImageUrl(updatedImagePath);
        product.setQuantity(request.getQuantity());
        product.setCategory(category);
        product.setActive(request.getActive());
        
        // Update toppings
        product.getToppings().clear();
        if (request.getToppingIds() != null && !request.getToppingIds().isEmpty()) {
            for (Long toppingId : request.getToppingIds()) {
                Topping topping = toppingRepository.findById(toppingId)
                        .orElseThrow(() -> new ResourceNotFoundException("Topping", toppingId));
                ProductTopping productTopping = ProductTopping.builder()
                        .product(product)
                        .topping(topping)
                        .build();
                product.getToppings().add(productTopping);
            }
        }
        
        Product savedProduct = productRepository.save(product);
        log.info("Product updated successfully: {}", id);

        if (StringUtils.hasText(existingImagePath) && !existingImagePath.equals(updatedImagePath)) {
            fileStorageService.deleteFile(existingImagePath);
        }

        return mapProductToDto(savedProduct);
    }

    @CacheEvict(value = {"products", "searchProducts", "topProducts"}, allEntries = true)
    public void deleteProduct(Long id) {
        log.info("Deleting product: {}", id);
        
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));

        String existingImagePath = product.getImageUrl();

        productRepository.delete(product);
        log.info("Product deleted successfully: {}", id);

        if (StringUtils.hasText(existingImagePath)) {
            fileStorageService.deleteFile(existingImagePath);
        }
    }
}
