package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.dto.request.MoMoCallbackRequest;
import com.fooddelivery.dto.response.MoMoPaymentResponse;
import com.fooddelivery.dto.response.MoMoQueryResponse;
import com.fooddelivery.service.MoMoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payment/momo")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class MoMoController {

    private final MoMoService moMoService;
    
    @Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    /**
     * Create MoMo payment URL
     * Endpoint: POST /api/v1/payment/momo/create
     */
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<MoMoPaymentResponse>> createPayment(
            @RequestParam Long orderId) {
        
        log.info("Creating MoMo payment for order: {}", orderId);
        
        MoMoPaymentResponse response = moMoService.createPayment(orderId);
        
        if (response.getResultCode() == 0) {
            return ResponseEntity.ok(ApiResponse.success(
                    response, 
                    "MoMo payment URL created successfully"
            ));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(
                            HttpStatus.BAD_REQUEST.value(),
                            "Failed to create MoMo payment: " + response.getMessage()
                    ));
        }
    }

    /**
     * Handle MoMo callback (IPN - Instant Payment Notification)
     * Endpoint: POST /api/v1/payment/momo/callback
     * This endpoint is called by MoMo server
     */
    @PostMapping("/callback")
    public ResponseEntity<Void> handleCallback(@RequestBody MoMoCallbackRequest callback) {
        log.info("Received MoMo callback: orderId={}, resultCode={}", 
                callback.getOrderId(), callback.getResultCode());
        
        try {
            moMoService.handleCallback(callback);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Error processing MoMo callback", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Handle MoMo return URL (user redirected back from MoMo)
     * Endpoint: GET /api/v1/payment/momo/return
     * This endpoint handles the redirect from MoMo payment page
     * IMPORTANT: This also updates payment status since IPN may not work on localhost
     */
    @GetMapping("/return")
    public ResponseEntity<Void> handleReturn(
            @RequestParam(required = false) String partnerCode,
            @RequestParam(required = false) String orderId,
            @RequestParam(required = false) String requestId,
            @RequestParam(required = false) Long amount,
            @RequestParam(required = false) String orderInfo,
            @RequestParam(required = false) String orderType,
            @RequestParam(required = false) Long transId,
            @RequestParam(required = false) Integer resultCode,
            @RequestParam(required = false) String message,
            @RequestParam(required = false) String payType,
            @RequestParam(required = false) Long responseTime,
            @RequestParam(required = false) String extraData,
            @RequestParam(required = false) String signature) {
        
        log.info("MoMo return: orderId={}, resultCode={}, message={}, transId={}", 
                orderId, resultCode, message, transId);
        
        // Extract real order ID from MoMo orderId format
        String realOrderId = orderId;
        if (orderId != null && orderId.startsWith("ORDER_")) {
            String[] parts = orderId.split("_");
            if (parts.length >= 2) {
                realOrderId = parts[1];
            }
        }
        
        // Update payment status (backup for when IPN doesn't work on localhost)
        if (realOrderId != null && resultCode != null) {
            try {
                // Create callback request to reuse the same logic
                MoMoCallbackRequest callbackRequest = MoMoCallbackRequest.builder()
                        .partnerCode(partnerCode)
                        .orderId(orderId)
                        .requestId(requestId)
                        .amount(amount)
                        .orderInfo(orderInfo)
                        .orderType(orderType)
                        .transId(transId)
                        .resultCode(resultCode)
                        .message(message)
                        .payType(payType)
                        .responseTime(responseTime)
                        .extraData(extraData)
                        .signature(signature)
                        .build();
                
                // Process payment update (without signature verification for return URL)
                moMoService.handleCallback(callbackRequest, false);
            } catch (Exception e) {
                log.error("Error updating payment status from return URL", e);
                // Continue to redirect even if update fails
            }
        }
        
        // Redirect to frontend with payment result
        String redirectUrl;
        
        if (resultCode != null && resultCode == 0) {
            // Payment successful - redirect to success page
            redirectUrl = frontendUrl + "/payment/success?orderId=" + realOrderId + 
                         "&transId=" + transId + 
                         "&amount=" + amount +
                         "&payType=" + (payType != null ? payType : "momo");
        } else {
            // Payment failed - redirect to failure page
            String encodedMessage = message != null ? java.net.URLEncoder.encode(message, java.nio.charset.StandardCharsets.UTF_8) : "";
            redirectUrl = frontendUrl + "/payment/failure?orderId=" + realOrderId + 
                         "&resultCode=" + resultCode +
                         "&message=" + encodedMessage;
        }
        
        log.info("Redirecting to: {}", redirectUrl);
        
        return ResponseEntity.status(HttpStatus.FOUND)
                .header("Location", redirectUrl)
                .build();
    }

    /**
     * Query transaction status
     * Endpoint: GET /api/v1/payment/momo/query/{orderId}
     */
    @GetMapping("/query/{orderId}")
    public ResponseEntity<ApiResponse<MoMoQueryResponse>> queryTransaction(
            @PathVariable String orderId) {
        
        log.info("Querying MoMo transaction for orderId: {}", orderId);
        
        MoMoQueryResponse response = moMoService.queryTransaction(orderId);
        
        return ResponseEntity.ok(ApiResponse.success(
                response, 
                "Transaction status retrieved successfully"
        ));
    }
}

