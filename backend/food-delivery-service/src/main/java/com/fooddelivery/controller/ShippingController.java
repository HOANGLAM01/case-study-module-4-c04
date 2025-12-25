package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.dto.PageResponse;
import com.fooddelivery.dto.request.CalculateDistanceRequest;
import com.fooddelivery.dto.response.ShippingCalculationResponse;
import com.fooddelivery.entity.ShippingRate;
import com.fooddelivery.entity.ShippingZone;
import com.fooddelivery.service.ShippingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/shipping")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ShippingController {

    private final ShippingService shippingService;

    /**
     * Calculate distance and shipping fee between two coordinates
     * POST /api/v1/shipping/calculate-distance
     * Body: { "latFrom": 21.0285, "lngFrom": 105.8542, "latTo": 21.0245, "lngTo": 105.8412 }
     */
    @PostMapping("/calculate-distance")
    public ResponseEntity<ApiResponse<ShippingCalculationResponse>> calculateDistanceAndFee(
            @Valid @RequestBody CalculateDistanceRequest request) {
        ShippingCalculationResponse response = shippingService.calculateShippingFee(
                request.getLatFrom(), 
                request.getLngFrom(), 
                request.getLatTo(), 
                request.getLngTo()
        );
        return ResponseEntity.ok(ApiResponse.success(response, "Distance and shipping fee calculated"));
    }

    /**
     * Calculate shipping fee from restaurant (41A Phú Diễn) to customer
     * GET /api/v1/shipping/calculate-from-restaurant?lat=21.0245&lng=105.8412
     */
    @GetMapping("/calculate-from-restaurant")
    public ResponseEntity<ApiResponse<ShippingCalculationResponse>> calculateFromRestaurant(
            @RequestParam Double lat,
            @RequestParam Double lng) {
        ShippingCalculationResponse response = shippingService.calculateShippingFee(lat, lng);
        return ResponseEntity.ok(ApiResponse.success(response, "Shipping fee calculated from 41A Phú Diễn"));
    }
    
    /**
     * Get restaurant location coordinates
     * GET /api/v1/shipping/restaurant-location
     */
    @GetMapping("/restaurant-location")
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> getRestaurantLocation() {
        double[] coords = shippingService.getRestaurantLocation();
        java.util.Map<String, Object> location = new java.util.HashMap<>();
        location.put("lat", coords[0]);
        location.put("lng", coords[1]);
        location.put("address", "41A Phú Diễn, Bắc Từ Liêm, Hà Nội");
        return ResponseEntity.ok(ApiResponse.success(location, "Restaurant location"));
    }

    /**
     * Legacy endpoint - calculate by address (returns default fee)
     */
    @GetMapping("/calculate")
    public ResponseEntity<ApiResponse<java.math.BigDecimal>> calculateFee(
            @RequestParam String address) {
        java.math.BigDecimal fee = shippingService.calculateShippingFee(address);
        return ResponseEntity.ok(ApiResponse.success(fee, "Shipping fee calculated"));
    }

    // Zone Endpoints
    @GetMapping("/zones")
    public ResponseEntity<ApiResponse<PageResponse<ShippingZone>>> getAllZones(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ShippingZone> zones = shippingService.getAllZones(pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.fromPage(zones)));
    }

    @GetMapping("/zones/{id}")
    public ResponseEntity<ApiResponse<ShippingZone>> getZoneById(@PathVariable Long id) {
        ShippingZone zone = shippingService.getZoneById(id);
        return ResponseEntity.ok(ApiResponse.success(zone));
    }

    @PostMapping("/zones")
    public ResponseEntity<ApiResponse<ShippingZone>> createZone(@RequestBody ShippingZone zone) {
        zone = shippingService.createZone(zone);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(zone, "Zone created successfully"));
    }

    @PutMapping("/zones/{id}")
    public ResponseEntity<ApiResponse<ShippingZone>> updateZone(
            @PathVariable Long id,
            @RequestBody ShippingZone zone) {
        zone = shippingService.updateZone(id, zone);
        return ResponseEntity.ok(ApiResponse.success(zone, "Zone updated successfully"));
    }

    @DeleteMapping("/zones/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteZone(@PathVariable Long id) {
        shippingService.deleteZone(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Zone deleted successfully"));
    }

    // Rate Endpoints
    @GetMapping("/zones/{zoneId}/rates")
    public ResponseEntity<ApiResponse<PageResponse<ShippingRate>>> getRatesByZone(
            @PathVariable Long zoneId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ShippingRate> rates = shippingService.getRatesByZone(zoneId, pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.fromPage(rates)));
    }

    @GetMapping("/rates/{id}")
    public ResponseEntity<ApiResponse<ShippingRate>> getRateById(@PathVariable Long id) {
        ShippingRate rate = shippingService.getRateById(id);
        return ResponseEntity.ok(ApiResponse.success(rate));
    }

    @PostMapping("/zones/{zoneId}/rates")
    public ResponseEntity<ApiResponse<ShippingRate>> createRate(
            @PathVariable Long zoneId,
            @RequestBody ShippingRate rate) {
        rate = shippingService.createRate(zoneId, rate);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(rate, "Rate created successfully"));
    }

    @PutMapping("/rates/{id}")
    public ResponseEntity<ApiResponse<ShippingRate>> updateRate(
            @PathVariable Long id,
            @RequestBody ShippingRate rate) {
        rate = shippingService.updateRate(id, rate);
        return ResponseEntity.ok(ApiResponse.success(rate, "Rate updated successfully"));
    }

    @DeleteMapping("/rates/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteRate(@PathVariable Long id) {
        shippingService.deleteRate(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Rate deleted successfully"));
    }
}
