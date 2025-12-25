package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.dto.response.VoucherDto;
import com.fooddelivery.entity.UserVoucher;
import com.fooddelivery.security.CustomUserDetailsService;
import com.fooddelivery.service.UserVoucherService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1/user-vouchers")
@RequiredArgsConstructor
public class UserVoucherController {

    private final UserVoucherService userVoucherService;

    @GetMapping("/my-vouchers")
    public ResponseEntity<ApiResponse<List<UserVoucherDto>>> getMyVouchers(Authentication authentication) {
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        Long userId = principal.getUser().getId();
        
        List<UserVoucher> userVouchers = userVoucherService.getAvailableUserVouchers(userId);
        
        List<UserVoucherDto> dtos = userVouchers.stream()
                .map(UserVoucherDto::fromEntity)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @PostMapping("/claim/{voucherCode}")
    public ResponseEntity<ApiResponse<UserVoucherDto>> claimVoucher(
            @PathVariable String voucherCode,
            Authentication authentication) {
        
        CustomUserDetailsService.CustomUserPrincipal principal = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        Long userId = principal.getUser().getId();
        
        UserVoucher userVoucher = userVoucherService.assignVoucherToUserByCode(userId, voucherCode);
        
        return ResponseEntity.ok(ApiResponse.success(
                UserVoucherDto.fromEntity(userVoucher),
                "Đã nhận voucher thành công!"
        ));
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserVoucherDto {
        private Long id;
        private VoucherDto voucher;
        private Boolean used;
        private String assignedAt;
        private String usedAt;

        public static UserVoucherDto fromEntity(UserVoucher userVoucher) {
            return UserVoucherDto.builder()
                    .id(userVoucher.getId())
                    .voucher(VoucherDto.fromEntity(userVoucher.getVoucher()))
                    .used(userVoucher.getUsed())
                    .assignedAt(userVoucher.getAssignedAt() != null ? userVoucher.getAssignedAt().toString() : null)
                    .usedAt(userVoucher.getUsedAt() != null ? userVoucher.getUsedAt().toString() : null)
                    .build();
        }
    }
}

