package com.fooddelivery.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ValidateVoucherRequest {
    
    @NotBlank(message = "Vui lòng nhập mã giảm giá")
    private String code;
    
    @NotNull(message = "Giá trị đơn hàng không hợp lệ")
    @Positive(message = "Giá trị đơn hàng phải lớn hơn 0")
    private BigDecimal orderAmount;
}

