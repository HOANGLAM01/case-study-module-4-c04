package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.dto.PageResponse;
import com.fooddelivery.dto.request.CreateVoucherRequest;
import com.fooddelivery.dto.request.ValidateVoucherRequest;
import com.fooddelivery.dto.response.VoucherDto;
import com.fooddelivery.entity.User;
import com.fooddelivery.entity.Voucher;
import com.fooddelivery.repository.UserRepository;
import com.fooddelivery.service.UserVoucherService;
import com.fooddelivery.service.VoucherService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/vouchers")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class VoucherController {

    private final VoucherService voucherService;
    private final UserVoucherService userVoucherService;
    private final UserRepository userRepository;

    // Public endpoints (for customers)
    
    @GetMapping("/public")
    public ResponseEntity<ApiResponse<PageResponse<VoucherDto>>> getPublicVouchers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Voucher> voucherPage = voucherService.getAllVouchersPaged(pageable);
        
        // Filter only active and valid vouchers for public
        Page<VoucherDto> voucherDtoPage = voucherPage.map(VoucherDto::fromEntity);
        
        return ResponseEntity.ok(ApiResponse.success(
                PageResponse.fromPage(voucherDtoPage),
                "Public vouchers retrieved successfully"
        ));
    }
    
    @GetMapping("/valid")
    public ResponseEntity<ApiResponse<List<VoucherDto>>> getAllValidVouchers() {
        List<Voucher> vouchers = voucherService.getAllValidVouchers();
        List<VoucherDto> voucherDtos = vouchers.stream()
                .map(VoucherDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(voucherDtos, "Valid vouchers retrieved successfully"));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<ApiResponse<VoucherDto>> getVoucherByCode(@PathVariable String code) {
        Voucher voucher = voucherService.getVoucherByCode(code);
        return ResponseEntity.ok(ApiResponse.success(
                VoucherDto.fromEntity(voucher), 
                "Voucher retrieved successfully"
        ));
    }

    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validateVoucher(
            @Valid @RequestBody ValidateVoucherRequest request) {
        
        Voucher voucher = voucherService.validateAndApplyVoucher(request.getCode(), request.getOrderAmount());
        BigDecimal discount = voucher.calculateDiscount(request.getOrderAmount());
        
        Map<String, Object> result = new HashMap<>();
        result.put("valid", true);
        result.put("voucher", VoucherDto.fromEntity(voucher));
        result.put("discountAmount", discount);
        result.put("finalAmount", request.getOrderAmount().subtract(discount));
        
        return ResponseEntity.ok(ApiResponse.success(result, "Voucher is valid"));
    }

    // Admin endpoints
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<VoucherDto>>> getAllVouchers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Voucher> voucherPage = voucherService.getAllVouchersPaged(pageable);
        
        Page<VoucherDto> voucherDtoPage = voucherPage.map(VoucherDto::fromEntity);
        
        return ResponseEntity.ok(ApiResponse.success(
                PageResponse.fromPage(voucherDtoPage),
                "Vouchers retrieved successfully"
        ));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<VoucherDto>> getVoucherById(@PathVariable Long id) {
        Voucher voucher = voucherService.getVoucherById(id);
        return ResponseEntity.ok(ApiResponse.success(
                VoucherDto.fromEntity(voucher),
                "Voucher retrieved successfully"
        ));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<VoucherDto>> createVoucher(
            @Valid @RequestBody CreateVoucherRequest request) {
        
        Voucher voucher = Voucher.builder()
                .code(request.getCode().toUpperCase())
                .description(request.getDescription())
                .discountType(Voucher.DiscountType.valueOf(request.getDiscountType()))
                .discountValue(request.getDiscountValue())
                .minOrderValue(request.getMinOrderValue())
                .maxDiscount(request.getMaxDiscount())
                .usageLimit(request.getUsageLimit())
                .validFrom(request.getValidFrom())
                .validTo(request.getValidTo())
                .active(request.getActive() != null ? request.getActive() : true)
                .build();
        
        Voucher savedVoucher = voucherService.createVoucher(voucher);
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(
                        VoucherDto.fromEntity(savedVoucher),
                        "Voucher created successfully"
                ));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<VoucherDto>> updateVoucher(
            @PathVariable Long id,
            @Valid @RequestBody CreateVoucherRequest request) {
        
        Voucher voucherData = Voucher.builder()
                .code(request.getCode().toUpperCase())
                .description(request.getDescription())
                .discountType(Voucher.DiscountType.valueOf(request.getDiscountType()))
                .discountValue(request.getDiscountValue())
                .minOrderValue(request.getMinOrderValue())
                .maxDiscount(request.getMaxDiscount())
                .usageLimit(request.getUsageLimit())
                .validFrom(request.getValidFrom())
                .validTo(request.getValidTo())
                .active(request.getActive() != null ? request.getActive() : true)
                .build();
        
        Voucher updatedVoucher = voucherService.updateVoucher(id, voucherData);
        
        return ResponseEntity.ok(ApiResponse.success(
                VoucherDto.fromEntity(updatedVoucher),
                "Voucher updated successfully"
        ));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteVoucher(@PathVariable Long id) {
        voucherService.deleteVoucher(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Voucher deleted successfully"));
    }

    @PutMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivateVoucher(@PathVariable Long id) {
        voucherService.deactivateVoucher(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Voucher deactivated successfully"));
    }

    @PostMapping("/{id}/increment-usage")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> incrementVoucherUsage(@PathVariable Long id) {
        Voucher voucher = voucherService.getVoucherById(id);
        voucherService.incrementVoucherUsage(voucher.getCode());
        return ResponseEntity.ok(ApiResponse.success(null, "Voucher usage incremented"));
    }

    // Send voucher to users (Admin only)
    
    @PostMapping("/{voucherId}/send-to-user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendVoucherToUser(
            @PathVariable Long voucherId,
            @PathVariable Long userId,
            @RequestParam(required = false) Integer usageLimit) {
        
        userVoucherService.sendVoucherToUser(voucherId, userId, usageLimit);
        
        Map<String, Object> result = new HashMap<>();
        result.put("voucherId", voucherId);
        result.put("userId", userId);
        result.put("usageLimit", usageLimit);
        result.put("message", "Voucher sent successfully to user");
        
        return ResponseEntity.ok(ApiResponse.success(result, "Voucher sent to user successfully"));
    }

    @PostMapping("/{voucherId}/send-to-all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendVoucherToAllUsers(
            @PathVariable Long voucherId,
            @RequestParam(required = false) Integer usageLimit) {
        
        Map<String, Object> result = userVoucherService.sendVoucherToAllUsers(voucherId, usageLimit);
        
        return ResponseEntity.ok(ApiResponse.success(
                result, 
                String.format("Voucher sent to %s users successfully", result.get("successCount"))
        ));
    }

    @PostMapping("/{voucherId}/send-to-multiple")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendVoucherToMultipleUsers(
            @PathVariable Long voucherId,
            @Valid @RequestBody SendVoucherToUsersRequest request) {
        
        Map<String, Object> result = userVoucherService.sendVoucherToMultipleUsers(
                voucherId, 
                request.getUserIds(),
                request.getUsageLimit()
        );
        
        return ResponseEntity.ok(ApiResponse.success(
                result, 
                String.format("Voucher sent to %s users successfully", result.get("successCount"))
        ));
    }

    // Search users (Admin only) - For selecting users to send vouchers
    @GetMapping("/users/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserSearchDto>>> searchUsers(
            @RequestParam(required = false) String keyword) {
        
        List<User> users;
        if (keyword != null && !keyword.trim().isEmpty()) {
            // Search by email or fullName, exclude ADMIN users
            users = userRepository.findAll().stream()
                    .filter(u -> u.getRole() == User.Role.USER)
                    .filter(u -> 
                        u.getEmail().toLowerCase().contains(keyword.toLowerCase()) ||
                        (u.getFullName() != null && u.getFullName().toLowerCase().contains(keyword.toLowerCase()))
                    )
                    .limit(50)
                    .collect(Collectors.toList());
        } else {
            // Return all USER role users (not ADMIN)
            users = userRepository.findAll().stream()
                    .filter(u -> u.getRole() == User.Role.USER)
                    .limit(50)
                    .collect(Collectors.toList());
        }
        
        List<UserSearchDto> userDtos = users.stream()
                .map(u -> UserSearchDto.builder()
                        .id(u.getId())
                        .email(u.getEmail())
                        .fullName(u.getFullName())
                        .phone(u.getPhone())
                        .build())
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(userDtos, "Users retrieved successfully"));
    }

    @Data
    static class SendVoucherToUsersRequest {
        private List<Long> userIds;
        private Integer usageLimit;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    static class UserSearchDto {
        private Long id;
        private String email;
        private String fullName;
        private String phone;
    }
}

