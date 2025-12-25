package com.fooddelivery.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDto {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private Integer quantity;
    private Long categoryId;
    private String categoryName;
    private Boolean active;
    private List<ToppingDto> toppings;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ToppingDto {
        private Long id;
        private String name;
        private BigDecimal price;
    }
}
