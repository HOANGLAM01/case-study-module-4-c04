package com.fooddelivery.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateVoucherRequest {
    
    @NotBlank(message = "Voucher code is required")
    private String code;
    
    private String description;
    
    @NotBlank(message = "Discount type is required")
    private String discountType; // PERCENTAGE or FIXED_AMOUNT
    
    @NotNull(message = "Discount value is required")
    @Positive(message = "Discount value must be positive")
    private BigDecimal discountValue;
    
    private BigDecimal minOrderValue;
    private BigDecimal maxDiscount;
    private Integer usageLimit;
    private LocalDateTime validFrom;
    private LocalDateTime validTo;
    
    private Boolean active = true;
}

