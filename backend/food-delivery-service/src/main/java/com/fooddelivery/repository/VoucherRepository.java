package com.fooddelivery.repository;

import com.fooddelivery.entity.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    
    Optional<Voucher> findByCode(String code);
    
    Optional<Voucher> findByCodeAndActiveTrue(String code);
    
    List<Voucher> findByActiveTrue();
    
    @Query("SELECT v FROM Voucher v WHERE v.active = true " +
           "AND (v.validFrom IS NULL OR v.validFrom <= :now) " +
           "AND (v.validTo IS NULL OR v.validTo >= :now) " +
           "AND (v.usageLimit IS NULL OR v.usageCount < v.usageLimit)")
    List<Voucher> findAllValidVouchers(LocalDateTime now);
    
    boolean existsByCode(String code);
}

