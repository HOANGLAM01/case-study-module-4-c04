package com.fooddelivery.dto.response;

import com.fooddelivery.entity.Voucher;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VoucherDto {
    
    private Long id;
    private String code;
    private String description;
    private String discountType;
    private BigDecimal discountValue;
    private BigDecimal minOrderValue;
    private BigDecimal maxDiscount;
    private Integer usageLimit;
    private Integer usageCount;
    private LocalDateTime validFrom;
    private LocalDateTime validTo;
    private Boolean active;
    private Boolean isValid;
    private LocalDateTime createdAt;

    public static VoucherDto fromEntity(Voucher voucher) {
        return VoucherDto.builder()
                .id(voucher.getId())
                .code(voucher.getCode())
                .description(voucher.getDescription())
                .discountType(voucher.getDiscountType().name())
                .discountValue(voucher.getDiscountValue())
                .minOrderValue(voucher.getMinOrderValue())
                .maxDiscount(voucher.getMaxDiscount())
                .usageLimit(voucher.getUsageLimit())
                .usageCount(voucher.getUsageCount())
                .validFrom(voucher.getValidFrom())
                .validTo(voucher.getValidTo())
                .active(voucher.getActive())
                .isValid(voucher.isValid())
                .createdAt(voucher.getCreatedAt())
                .build();
    }
}

