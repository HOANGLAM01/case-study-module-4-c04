package com.fooddelivery.repository;

import com.fooddelivery.entity.UserVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserVoucherRepository extends JpaRepository<UserVoucher, Long> {
    
    List<UserVoucher> findByUserId(Long userId);
    
    List<UserVoucher> findByUserIdAndUsedFalse(Long userId);
    
    Optional<UserVoucher> findByUserIdAndVoucherId(Long userId, Long voucherId);
    
    @Query("SELECT uv FROM UserVoucher uv WHERE uv.user.id = :userId AND uv.voucher.code = :code AND uv.used = false")
    Optional<UserVoucher> findByUserIdAndVoucherCodeAndNotUsed(@Param("userId") Long userId, @Param("code") String code);
    
    boolean existsByUserIdAndVoucherId(Long userId, Long voucherId);
}

