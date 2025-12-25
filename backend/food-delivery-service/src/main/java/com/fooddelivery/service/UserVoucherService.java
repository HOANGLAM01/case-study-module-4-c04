package com.fooddelivery.service;

import com.fooddelivery.entity.User;
import com.fooddelivery.entity.UserVoucher;
import com.fooddelivery.entity.Voucher;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.UserRepository;
import com.fooddelivery.repository.UserVoucherRepository;
import com.fooddelivery.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class UserVoucherService {

    private final UserVoucherRepository userVoucherRepository;
    private final UserRepository userRepository;
    private final VoucherRepository voucherRepository;

    public List<UserVoucher> getUserVouchers(Long userId) {
        return userVoucherRepository.findByUserId(userId);
    }

    public List<UserVoucher> getAvailableUserVouchers(Long userId) {
        List<UserVoucher> userVouchers = userVoucherRepository.findByUserIdAndUsedFalse(userId);
        
        // Filter only valid vouchers
        return userVouchers.stream()
                .filter(uv -> uv.getVoucher().isValid())
                .collect(Collectors.toList());
    }

    public UserVoucher assignVoucherToUser(Long userId, Long voucherId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));

        // Check if user already has this voucher
        if (userVoucherRepository.existsByUserIdAndVoucherId(userId, voucherId)) {
            throw new BusinessException("User already has this voucher");
        }

        UserVoucher userVoucher = UserVoucher.builder()
                .user(user)
                .voucher(voucher)
                .used(false)
                .build();

        userVoucher = userVoucherRepository.save(userVoucher);
        log.info("Assigned voucher {} to user {}", voucher.getCode(), user.getEmail());
        
        return userVoucher;
    }

    public UserVoucher assignVoucherToUserByCode(Long userId, String voucherCode) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Voucher voucher = voucherRepository.findByCodeAndActiveTrue(voucherCode)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found or inactive"));

        // Check if user already has this voucher
        if (userVoucherRepository.existsByUserIdAndVoucherId(userId, voucher.getId())) {
            throw new BusinessException("Bạn đã có voucher này rồi");
        }

        UserVoucher userVoucher = UserVoucher.builder()
                .user(user)
                .voucher(voucher)
                .used(false)
                .build();

        userVoucher = userVoucherRepository.save(userVoucher);
        log.info("Assigned voucher {} to user {}", voucher.getCode(), user.getEmail());
        
        return userVoucher;
    }

    public void assignWelcomeVoucherToNewUser(Long userId) {
        try {
            // Find welcome voucher by code
            Voucher welcomeVoucher = voucherRepository.findByCodeAndActiveTrue("WELCOME10")
                    .orElse(null);
            
            if (welcomeVoucher != null) {
                assignVoucherToUser(userId, welcomeVoucher.getId());
                log.info("Welcome voucher assigned to new user {}", userId);
            } else {
                log.warn("Welcome voucher WELCOME10 not found");
            }
        } catch (Exception e) {
            log.error("Error assigning welcome voucher to user {}: {}", userId, e.getMessage());
        }
    }

    public UserVoucher useVoucher(Long userId, String voucherCode) {
        UserVoucher userVoucher = userVoucherRepository.findByUserIdAndVoucherCodeAndNotUsed(userId, voucherCode)
                .orElseThrow(() -> new BusinessException("Bạn không có voucher này hoặc đã sử dụng rồi"));

        if (!userVoucher.getVoucher().isValid()) {
            throw new BusinessException("Voucher không còn hiệu lực");
        }

        userVoucher.markAsUsed();
        userVoucherRepository.save(userVoucher);
        
        log.info("User {} used voucher {}", userId, voucherCode);
        return userVoucher;
    }

    /**
     * Send voucher to a specific user (Admin function)
     */
    public UserVoucher sendVoucherToUser(Long voucherId, Long userId, Integer customUsageLimit) {
        log.info("Admin sending voucher {} to user {} with usage limit {}", voucherId, userId, customUsageLimit);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Skip if user is ADMIN
        if (user.getRole() == User.Role.ADMIN) {
            throw new BusinessException("Cannot send voucher to admin users");
        }
        
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));

        // Check if user already has this voucher
        if (userVoucherRepository.existsByUserIdAndVoucherId(userId, voucherId)) {
            throw new BusinessException("User already has this voucher");
        }

        UserVoucher userVoucher = UserVoucher.builder()
                .user(user)
                .voucher(voucher)
                .used(false)
                .usageLimit(customUsageLimit)
                .usageCount(0)
                .build();

        return userVoucherRepository.save(userVoucher);
    }

    /**
     * Send voucher to all users (Admin function)
     * Returns a map with success count and failed user IDs
     */
    public Map<String, Object> sendVoucherToAllUsers(Long voucherId, Integer customUsageLimit) {
        log.info("Admin sending voucher {} to all users with usage limit {}", voucherId, customUsageLimit);
        
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));
        
        List<User> allUsers = userRepository.findAll();
        
        int successCount = 0;
        int skippedAdmins = 0;
        List<Map<String, Object>> failedUsers = new ArrayList<>();
        
        for (User user : allUsers) {
            try {
                // Skip ADMIN users
                if (user.getRole() == User.Role.ADMIN) {
                    skippedAdmins++;
                    log.info("Skipped admin user {}", user.getEmail());
                    continue;
                }
                
                // Skip if user already has this voucher
                if (!userVoucherRepository.existsByUserIdAndVoucherId(user.getId(), voucherId)) {
                    UserVoucher userVoucher = UserVoucher.builder()
                            .user(user)
                            .voucher(voucher)
                            .used(false)
                            .usageLimit(customUsageLimit)
                            .usageCount(0)
                            .build();
                    userVoucherRepository.save(userVoucher);
                    successCount++;
                    log.info("Sent voucher {} to user {}", voucher.getCode(), user.getEmail());
                } else {
                    log.info("User {} already has voucher {}", user.getEmail(), voucher.getCode());
                }
            } catch (Exception e) {
                log.error("Failed to send voucher to user {}: {}", user.getEmail(), e.getMessage());
                Map<String, Object> failedUser = new HashMap<>();
                failedUser.put("userId", user.getId());
                failedUser.put("email", user.getEmail());
                failedUser.put("reason", e.getMessage());
                failedUsers.add(failedUser);
            }
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("totalUsers", allUsers.size());
        result.put("successCount", successCount);
        result.put("skippedAdmins", skippedAdmins);
        result.put("failedCount", failedUsers.size());
        result.put("failedUsers", failedUsers);
        result.put("voucherCode", voucher.getCode());
        
        log.info("Sent voucher {} to {} users successfully (skipped {} admins) out of {} total users", 
                voucher.getCode(), successCount, skippedAdmins, allUsers.size());
        
        return result;
    }

    /**
     * Send voucher to multiple specific users (Admin function)
     */
    public Map<String, Object> sendVoucherToMultipleUsers(Long voucherId, List<Long> userIds, Integer customUsageLimit) {
        log.info("Admin sending voucher {} to {} users with usage limit {}", voucherId, userIds.size(), customUsageLimit);
        
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));
        
        int successCount = 0;
        int skippedAdmins = 0;
        List<Map<String, Object>> failedUsers = new ArrayList<>();
        
        for (Long userId : userIds) {
            try {
                User user = userRepository.findById(userId)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
                
                // Skip ADMIN users
                if (user.getRole() == User.Role.ADMIN) {
                    skippedAdmins++;
                    log.info("Skipped admin user {}", user.getEmail());
                    continue;
                }
                
                // Skip if user already has this voucher
                if (!userVoucherRepository.existsByUserIdAndVoucherId(userId, voucherId)) {
                    UserVoucher userVoucher = UserVoucher.builder()
                            .user(user)
                            .voucher(voucher)
                            .used(false)
                            .usageLimit(customUsageLimit)
                            .usageCount(0)
                            .build();
                    userVoucherRepository.save(userVoucher);
                    successCount++;
                    log.info("Sent voucher {} to user {}", voucher.getCode(), user.getEmail());
                } else {
                    log.info("User {} already has voucher {}", user.getEmail(), voucher.getCode());
                }
            } catch (Exception e) {
                log.error("Failed to send voucher to user {}: {}", userId, e.getMessage());
                Map<String, Object> failedUser = new HashMap<>();
                failedUser.put("userId", userId);
                failedUser.put("reason", e.getMessage());
                failedUsers.add(failedUser);
            }
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("totalUsers", userIds.size());
        result.put("successCount", successCount);
        result.put("skippedAdmins", skippedAdmins);
        result.put("failedCount", failedUsers.size());
        result.put("failedUsers", failedUsers);
        result.put("voucherCode", voucher.getCode());
        
        log.info("Sent voucher {} to {} users successfully (skipped {} admins) out of {} requested", 
                voucher.getCode(), successCount, skippedAdmins, userIds.size());
        
        return result;
    }
}

