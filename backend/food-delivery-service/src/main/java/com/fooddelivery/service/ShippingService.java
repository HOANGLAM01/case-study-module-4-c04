package com.fooddelivery.service;

import com.fooddelivery.dto.response.ShippingCalculationResponse;
import com.fooddelivery.entity.ShippingRate;
import com.fooddelivery.entity.ShippingZone;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.ShippingRateRepository;
import com.fooddelivery.repository.ShippingZoneRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ShippingService {

    private final ShippingZoneRepository shippingZoneRepository;
    private final ShippingRateRepository shippingRateRepository;

    // Restaurant location: 41A Phú Diễn, Bắc Từ Liêm, Hà Nội
    private static final double RESTAURANT_LAT = 21.0533;
    private static final double RESTAURANT_LNG = 105.7695;

    /**
     * Calculate distance between two coordinates using Haversine formula
     * @param lat1 Latitude of point 1
     * @param lng1 Longitude of point 1
     * @param lat2 Latitude of point 2
     * @param lng2 Longitude of point 2
     * @return Distance in kilometers
     */
    public double calculateDistance(double lat1, double lng1, double lat2, double lng2) {
        final int EARTH_RADIUS = 6371; // Radius of the earth in km

        double latDistance = Math.toRadians(lat2 - lat1);
        double lngDistance = Math.toRadians(lng2 - lng1);
        
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lngDistance / 2) * Math.sin(lngDistance / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        double distance = EARTH_RADIUS * c;
        
        log.info("Calculated distance: {} km", String.format("%.2f", distance));
        return distance;
    }

    /**
     * Calculate shipping fee based on distance
     * Bảng giá:
     * - Dưới 2km: 15,000đ
     * - 2-5km: 20,000đ
     * - 5-10km: 30,000đ
     * - Trên 10km: 40,000đ
     */
    public ShippingCalculationResponse calculateShippingFeeByDistance(double distanceKm) {
        BigDecimal fee;
        String distanceRange;
        String estimatedTime;

        if (distanceKm < 2) {
            fee = BigDecimal.valueOf(15000);
            distanceRange = "Dưới 2km";
            estimatedTime = "20-30 phút";
        } else if (distanceKm < 5) {
            fee = BigDecimal.valueOf(20000);
            distanceRange = "2-5km";
            estimatedTime = "30-40 phút";
        } else if (distanceKm < 10) {
            fee = BigDecimal.valueOf(30000);
            distanceRange = "5-10km";
            estimatedTime = "40-50 phút";
        } else {
            fee = BigDecimal.valueOf(40000);
            distanceRange = "Trên 10km";
            estimatedTime = "50-60 phút";
        }

        log.info("Shipping fee for {} km: {} VND", String.format("%.2f", distanceKm), fee);

        return ShippingCalculationResponse.builder()
                .distanceKm(Math.round(distanceKm * 100.0) / 100.0) // Round to 2 decimal places
                .shippingFee(fee)
                .distanceRange(distanceRange)
                .estimatedTime(estimatedTime)
                .build();
    }

    /**
     * Calculate shipping fee from restaurant to customer
     * Restaurant location: 41A Phú Diễn, Bắc Từ Liêm, Hà Nội
     */
    public ShippingCalculationResponse calculateShippingFee(double customerLat, double customerLng) {
        double distance = calculateDistance(RESTAURANT_LAT, RESTAURANT_LNG, customerLat, customerLng);
        return calculateShippingFeeByDistance(distance);
    }
    
    /**
     * Get restaurant coordinates
     */
    public double[] getRestaurantLocation() {
        return new double[]{RESTAURANT_LAT, RESTAURANT_LNG};
    }

    /**
     * Calculate shipping fee with custom from location
     */
    public ShippingCalculationResponse calculateShippingFee(double fromLat, double fromLng, double toLat, double toLng) {
        double distance = calculateDistance(fromLat, fromLng, toLat, toLng);
        return calculateShippingFeeByDistance(distance);
    }

    public BigDecimal calculateShippingFee(String address) {
        // Simple implementation - default fee
        // In production, this would parse address and look up rates
        log.info("Calculating shipping fee for address: {}", address);
        return BigDecimal.valueOf(15000); // Default 15k VND
    }

    public Page<ShippingZone> getAllZones(Pageable pageable) {
        return shippingZoneRepository.findAll(pageable);
    }

    public ShippingZone getZoneById(Long id) {
        return shippingZoneRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ShippingZone", id));
    }

    public ShippingZone createZone(ShippingZone zone) {
        zone = shippingZoneRepository.save(zone);
        log.info("Shipping zone created: {}", zone.getId());
        return zone;
    }

    public ShippingZone updateZone(Long id, ShippingZone zoneUpdate) {
        ShippingZone zone = getZoneById(id);
        if (zoneUpdate.getName() != null) zone.setName(zoneUpdate.getName());
        if (zoneUpdate.getDescription() != null) zone.setDescription(zoneUpdate.getDescription());
        if (zoneUpdate.getActive() != null) zone.setActive(zoneUpdate.getActive());
        zone = shippingZoneRepository.save(zone);
        log.info("Shipping zone updated: {}", id);
        return zone;
    }

    public void deleteZone(Long id) {
        ShippingZone zone = getZoneById(id);
        shippingZoneRepository.delete(zone);
        log.info("Shipping zone deleted: {}", id);
    }

    public Page<ShippingRate> getRatesByZone(Long zoneId, Pageable pageable) {
        return shippingRateRepository.findByZoneId(zoneId, pageable);
    }

    public ShippingRate getRateById(Long id) {
        return shippingRateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ShippingRate", id));
    }

    public ShippingRate createRate(Long zoneId, ShippingRate rate) {
        ShippingZone zone = getZoneById(zoneId);
        rate.setZone(zone);
        rate = shippingRateRepository.save(rate);
        log.info("Shipping rate created: {}", rate.getId());
        return rate;
    }

    public ShippingRate updateRate(Long id, ShippingRate rateUpdate) {
        ShippingRate rate = getRateById(id);
        if (rateUpdate.getDistrict() != null) rate.setDistrict(rateUpdate.getDistrict());
        if (rateUpdate.getFee() != null) rate.setFee(rateUpdate.getFee());
        if (rateUpdate.getActive() != null) rate.setActive(rateUpdate.getActive());
        rate = shippingRateRepository.save(rate);
        log.info("Shipping rate updated: {}", id);
        return rate;
    }

    public void deleteRate(Long id) {
        ShippingRate rate = getRateById(id);
        shippingRateRepository.delete(rate);
        log.info("Shipping rate deleted: {}", id);
    }
}
