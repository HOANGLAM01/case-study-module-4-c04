package com.fooddelivery.repository;

import com.fooddelivery.entity.ShippingRate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShippingRateRepository extends JpaRepository<ShippingRate, Long> {
    Page<ShippingRate> findByZoneId(Long zoneId, Pageable pageable);
    Optional<ShippingRate> findByZoneIdAndDistrict(Long zoneId, String district);
}
