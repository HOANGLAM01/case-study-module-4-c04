package com.fooddelivery.service;

import com.fooddelivery.entity.Voucher;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class VoucherService {

    private final VoucherRepository voucherRepository;

    public List<Voucher> getAllVouchers() {
        return voucherRepository.findAll();
    }

    public Page<Voucher> getAllVouchersPaged(Pageable pageable) {
        return voucherRepository.findAll(pageable);
    }

    public List<Voucher> getAllActiveVouchers() {
        return voucherRepository.findByActiveTrue();
    }

    public List<Voucher> getAllValidVouchers() {
        return voucherRepository.findAllValidVouchers(LocalDateTime.now());
    }

    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found with id: " + id));
    }

    public Voucher getVoucherByCode(String code) {
        return voucherRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> new ResourceNotFoundException("Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"));
    }

    public Voucher createVoucher(Voucher voucher) {
        // Check if code already exists
        if (voucherRepository.existsByCode(voucher.getCode())) {
            throw new BusinessException("Voucher code already exists: " + voucher.getCode());
        }

        // Validate voucher data
        validateVoucher(voucher);

        Voucher savedVoucher = voucherRepository.save(voucher);
        log.info("Created new voucher: {}", savedVoucher.getCode());
        return savedVoucher;
    }

    public Voucher updateVoucher(Long id, Voucher voucherData) {
        Voucher existingVoucher = getVoucherById(id);

        // Check if code is being changed and if new code already exists
        if (!existingVoucher.getCode().equals(voucherData.getCode())) {
            if (voucherRepository.existsByCode(voucherData.getCode())) {
                throw new BusinessException("Voucher code already exists: " + voucherData.getCode());
            }
        }

        // Update fields
        existingVoucher.setCode(voucherData.getCode());
        existingVoucher.setDescription(voucherData.getDescription());
        existingVoucher.setDiscountType(voucherData.getDiscountType());
        existingVoucher.setDiscountValue(voucherData.getDiscountValue());
        existingVoucher.setMinOrderValue(voucherData.getMinOrderValue());
        existingVoucher.setMaxDiscount(voucherData.getMaxDiscount());
        existingVoucher.setUsageLimit(voucherData.getUsageLimit());
        existingVoucher.setValidFrom(voucherData.getValidFrom());
        existingVoucher.setValidTo(voucherData.getValidTo());
        existingVoucher.setActive(voucherData.getActive());

        // Validate updated voucher
        validateVoucher(existingVoucher);

        Voucher savedVoucher = voucherRepository.save(existingVoucher);
        log.info("Updated voucher: {}", savedVoucher.getCode());
        return savedVoucher;
    }

    public void deleteVoucher(Long id) {
        Voucher voucher = getVoucherById(id);
        voucherRepository.delete(voucher);
        log.info("Deleted voucher: {}", voucher.getCode());
    }

    public void deactivateVoucher(Long id) {
        Voucher voucher = getVoucherById(id);
        voucher.setActive(false);
        voucherRepository.save(voucher);
        log.info("Deactivated voucher: {}", voucher.getCode());
    }

    public Voucher validateAndApplyVoucher(String code, BigDecimal orderAmount) {
        Voucher voucher = getVoucherByCode(code);

        if (!voucher.isValid()) {
            LocalDateTime now = LocalDateTime.now();
            
            // Check specific validation failure reasons
            if (!voucher.getActive()) {
                throw new BusinessException("Mã giảm giá đã bị vô hiệu hóa");
            }
            
            if (voucher.getValidFrom() != null && now.isBefore(voucher.getValidFrom())) {
                throw new BusinessException("Mã giảm giá chưa có hiệu lực");
            }
            
            if (voucher.getValidTo() != null && now.isAfter(voucher.getValidTo())) {
                throw new BusinessException("Mã giảm giá đã hết hạn");
            }
            
            if (voucher.getUsageLimit() != null && voucher.getUsageCount() >= voucher.getUsageLimit()) {
                throw new BusinessException("Mã giảm giá đã hết lượt sử dụng");
            }
            
            throw new BusinessException("Mã giảm giá không hợp lệ");
        }

        if (!voucher.canApplyToOrder(orderAmount)) {
            if (voucher.getMinOrderValue() != null) {
                throw new BusinessException(String.format(
                    "Đơn hàng tối thiểu %s₫ để sử dụng mã giảm giá này",
                    String.format("%,.0f", voucher.getMinOrderValue())
                ));
            }
            throw new BusinessException("Không thể áp dụng mã giảm giá cho đơn hàng này");
        }

        return voucher;
    }

    public BigDecimal calculateDiscount(String code, BigDecimal orderAmount) {
        Voucher voucher = validateAndApplyVoucher(code, orderAmount);
        BigDecimal discount = voucher.calculateDiscount(orderAmount);
        log.info("Calculated discount for voucher {}: {} VND", code, discount);
        return discount;
    }

    public void incrementVoucherUsage(String code) {
        Voucher voucher = voucherRepository.findByCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found: " + code));
        
        voucher.incrementUsageCount();
        voucherRepository.save(voucher);
        log.info("Incremented usage count for voucher {}: {}", code, voucher.getUsageCount());
    }

    private void validateVoucher(Voucher voucher) {
        if (voucher.getCode() == null || voucher.getCode().trim().isEmpty()) {
            throw new BusinessException("Voucher code is required");
        }

        if (voucher.getDiscountValue() == null || voucher.getDiscountValue().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Discount value must be greater than 0");
        }

        if (voucher.getDiscountType() == Voucher.DiscountType.PERCENTAGE) {
            if (voucher.getDiscountValue().compareTo(BigDecimal.valueOf(100)) > 0) {
                throw new BusinessException("Percentage discount cannot exceed 100%");
            }
        }

        if (voucher.getMinOrderValue() != null && voucher.getMinOrderValue().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("Minimum order value cannot be negative");
        }

        if (voucher.getValidFrom() != null && voucher.getValidTo() != null) {
            if (voucher.getValidTo().isBefore(voucher.getValidFrom())) {
                throw new BusinessException("Valid to date must be after valid from date");
            }
        }

        if (voucher.getUsageLimit() != null && voucher.getUsageLimit() < 0) {
            throw new BusinessException("Usage limit cannot be negative");
        }
    }
}

