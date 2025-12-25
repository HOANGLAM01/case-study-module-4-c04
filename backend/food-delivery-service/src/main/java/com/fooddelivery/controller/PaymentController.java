package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.entity.Payment;
import com.fooddelivery.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Payment>> createPayment(
            @RequestParam Long orderId,
            @RequestParam Payment.PaymentMethod method) {
        Payment payment = paymentService.createPayment(orderId, method);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(payment, "Payment created successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Payment>> getPaymentById(@PathVariable Long id) {
        Payment payment = paymentService.getPaymentById(id);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse<Payment>> getPaymentByOrderId(@PathVariable Long orderId) {
        Payment payment = paymentService.getPaymentByOrderId(orderId);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<Payment>> completePayment(
            @PathVariable Long id,
            @RequestParam(required = false) String transactionId) {
        Payment payment = paymentService.completePayment(id, transactionId != null ? transactionId : "");
        return ResponseEntity.ok(ApiResponse.success(payment, "Payment completed"));
    }

    @PostMapping("/{id}/fail")
    public ResponseEntity<ApiResponse<Payment>> failPayment(
            @PathVariable Long id,
            @RequestParam String reason) {
        Payment payment = paymentService.failPayment(id, reason);
        return ResponseEntity.ok(ApiResponse.success(payment, "Payment failed"));
    }

    @PostMapping("/{id}/cod")
    public ResponseEntity<ApiResponse<Payment>> processCOD(@PathVariable Long id) {
        Payment payment = paymentService.processCODPayment(id);
        return ResponseEntity.ok(ApiResponse.success(payment, "COD payment processed"));
    }

    @PostMapping("/{id}/vnpay-url")
    public ResponseEntity<ApiResponse<String>> getVNPayUrl(
            @PathVariable Long id,
            @RequestParam(required = false) String returnUrl) {
        String url = paymentService.generateVNPayPaymentUrl(id, returnUrl != null ? returnUrl : "");
        return ResponseEntity.ok(ApiResponse.success(url, "VNPay URL generated"));
    }

    @PostMapping("/{id}/momo-url")
    public ResponseEntity<ApiResponse<String>> getMoMoUrl(
            @PathVariable Long id,
            @RequestParam(required = false) String returnUrl) {
        String url = paymentService.generateMoMoPaymentUrl(id, returnUrl != null ? returnUrl : "");
        return ResponseEntity.ok(ApiResponse.success(url, "MoMo URL generated"));
    }

    @PostMapping("/vnpay/callback")
    public ResponseEntity<ApiResponse<Object>> vnpayCallback(
            @RequestParam String vnp_ResponseCode,
            @RequestParam String vnp_TxnRef) {
        paymentService.verifyVNPayCallback(vnp_ResponseCode, vnp_TxnRef);
        return ResponseEntity.ok(ApiResponse.success(null, "Callback processed"));
    }
}
