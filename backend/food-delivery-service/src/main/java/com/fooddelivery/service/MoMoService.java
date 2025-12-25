package com.fooddelivery.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fooddelivery.config.MoMoConfig;
import com.fooddelivery.dto.request.MoMoCallbackRequest;
import com.fooddelivery.dto.request.MoMoPaymentRequest;
import com.fooddelivery.dto.request.MoMoQueryRequest;
import com.fooddelivery.dto.response.MoMoPaymentResponse;
import com.fooddelivery.dto.response.MoMoQueryResponse;
import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.Payment;
import com.fooddelivery.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class MoMoService {

    private final MoMoConfig moMoConfig;
    private final OrderService orderService;
    private final PaymentService paymentService;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Create MoMo payment URL
     * Based on MoMo API documentation: https://developers.momo.vn
     */
    public MoMoPaymentResponse createPayment(Long orderId) {
        try {
            Order order = orderService.getOrderById(orderId);
            
            // Generate unique request ID
            String requestId = UUID.randomUUID().toString();
            String orderIdStr = "ORDER_" + orderId + "_" + System.currentTimeMillis();
            
            // Convert amount to Long (MoMo requires amount in VND, no decimals)
            Long amount = order.getTotalAmount().longValue();
            
            String orderInfo = "Thanh toán đơn hàng #" + orderId;
            String extraData = ""; // Can store additional data as base64
            String requestType = "payWithATM"; // Payment type - ATM/Domestic card
            
            // Create signature using HMAC SHA256
            String rawSignature = "accessKey=" + moMoConfig.getAccessKey() +
                    "&amount=" + amount +
                    "&extraData=" + extraData +
                    "&ipnUrl=" + moMoConfig.getNotifyUrl() +
                    "&orderId=" + orderIdStr +
                    "&orderInfo=" + orderInfo +
                    "&partnerCode=" + moMoConfig.getPartnerCode() +
                    "&redirectUrl=" + moMoConfig.getReturnUrl() +
                    "&requestId=" + requestId +
                    "&requestType=" + requestType;
            
            String signature = hmacSHA256(rawSignature, moMoConfig.getSecretKey());
            
            // Build request
            MoMoPaymentRequest request = MoMoPaymentRequest.builder()
                    .partnerCode(moMoConfig.getPartnerCode())
                    .partnerName("Food Delivery Service")
                    .storeId("FoodStore01")
                    .accessKey(moMoConfig.getAccessKey())
                    .requestId(requestId)
                    .amount(amount)
                    .orderId(orderIdStr)
                    .orderInfo(orderInfo)
                    .redirectUrl(moMoConfig.getReturnUrl())
                    .ipnUrl(moMoConfig.getNotifyUrl())
                    .extraData(extraData)
                    .requestType(requestType)
                    .signature(signature)
                    .lang("vi")
                    .build();
            
            log.info("Creating MoMo payment for order: {}, amount: {}", orderId, amount);
            log.debug("MoMo request: {}", objectMapper.writeValueAsString(request));
            
            // Send request to MoMo
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<MoMoPaymentRequest> entity = new HttpEntity<>(request, headers);
            
            String url = moMoConfig.getEndpoint() + MoMoConfig.CREATE_PAYMENT_URL;
            ResponseEntity<MoMoPaymentResponse> response = restTemplate.postForEntity(
                    url, 
                    entity, 
                    MoMoPaymentResponse.class
            );
            
            MoMoPaymentResponse moMoResponse = response.getBody();
            
            if (moMoResponse != null) {
                log.info("MoMo payment response: resultCode={}, message={}", 
                        moMoResponse.getResultCode(), moMoResponse.getMessage());
                
                // Save payment record
                Payment payment = Payment.builder()
                        .order(order)
                        .paymentMethod(Payment.PaymentMethod.MOMO)
                        .amount(order.getTotalAmount())
                        .status(Payment.PaymentStatus.PENDING)
                        .transactionId(requestId)
                        .build();
                
                paymentService.savePayment(payment);
                
                // Store MoMo orderId for callback verification
                moMoResponse.setOrderId(orderIdStr);
                
                return moMoResponse;
            }
            
            throw new BusinessException("Failed to create MoMo payment");
            
        } catch (Exception e) {
            log.error("Error creating MoMo payment for order: {}", orderId, e);
            throw new BusinessException("Error creating MoMo payment: " + e.getMessage());
        }
    }

    /**
     * Handle MoMo callback (IPN - Instant Payment Notification)
     */
    public void handleCallback(MoMoCallbackRequest callback) {
        handleCallback(callback, true);
    }

    /**
     * Handle MoMo callback with optional signature verification
     * @param callback MoMo callback data
     * @param verifySignature whether to verify signature
     */
    public void handleCallback(MoMoCallbackRequest callback, boolean verifySignature) {
        try {
            log.info("Received MoMo callback for orderId: {}, resultCode: {}", 
                    callback.getOrderId(), callback.getResultCode());
            
            // Verify signature if required
            if (verifySignature) {
                String rawSignature = "accessKey=" + moMoConfig.getAccessKey() +
                        "&amount=" + callback.getAmount() +
                        "&extraData=" + callback.getExtraData() +
                        "&message=" + callback.getMessage() +
                        "&orderId=" + callback.getOrderId() +
                        "&orderInfo=" + callback.getOrderInfo() +
                        "&orderType=" + callback.getOrderType() +
                        "&partnerCode=" + callback.getPartnerCode() +
                        "&payType=" + callback.getPayType() +
                        "&requestId=" + callback.getRequestId() +
                        "&responseTime=" + callback.getResponseTime() +
                        "&resultCode=" + callback.getResultCode() +
                        "&transId=" + callback.getTransId();
                
                String expectedSignature = hmacSHA256(rawSignature, moMoConfig.getSecretKey());
                
                if (!expectedSignature.equals(callback.getSignature())) {
                    log.error("Invalid MoMo signature. Expected: {}, Received: {}", 
                            expectedSignature, callback.getSignature());
                    throw new BusinessException("Invalid signature");
                }
            }
            
            // Extract order ID from MoMo orderId format: ORDER_{id}_{timestamp}
            String orderIdStr = callback.getOrderId();
            Long orderId = extractOrderId(orderIdStr);
            
            Order order = orderService.getOrderById(orderId);
            Payment payment = paymentService.getPaymentByOrderId(orderId);
            
            if (callback.getResultCode() == 0) {
                boolean wasPending = payment.getStatus() == null || payment.getStatus() == Payment.PaymentStatus.PENDING;
                // Payment successful
                paymentService.updatePaymentStatusByOrderId(orderId, Payment.PaymentStatus.COMPLETED, String.valueOf(callback.getTransId()));

                if (wasPending || order.getStatus() == Order.OrderStatus.PENDING || order.getStatus() == Order.OrderStatus.CANCELLED) {
                    orderService.updateOrderStatus(orderId, Order.OrderStatus.CONFIRMED);
                }

                log.info("MoMo payment successful for order: {}, transId: {}",orderId, callback.getTransId());
            } else {
                // Payment failed
                paymentService.updatePaymentStatusByOrderId(orderId, Payment.PaymentStatus.FAILED, String.valueOf(callback.getTransId()));
                
                if (order.getStatus() != Order.OrderStatus.DELIVERED) {
                    orderService.updateOrderStatus(orderId, Order.OrderStatus.CANCELLED);
                }
                
                log.warn("MoMo payment failed for order: {}, resultCode: {}, message: {}", 
                        orderId, callback.getResultCode(), callback.getMessage());
            }
            
        } catch (Exception e) {
            log.error("Error handling MoMo callback", e);
            throw new BusinessException("Error processing MoMo callback: " + e.getMessage());
        }
    }

    /**
     * Query transaction status from MoMo
     */
    public MoMoQueryResponse queryTransaction(String orderId) {
        try {
            String requestId = UUID.randomUUID().toString();
            
            // Create signature
            String rawSignature = "accessKey=" + moMoConfig.getAccessKey() +
                    "&orderId=" + orderId +
                    "&partnerCode=" + moMoConfig.getPartnerCode() +
                    "&requestId=" + requestId;
            
            String signature = hmacSHA256(rawSignature, moMoConfig.getSecretKey());
            
            MoMoQueryRequest request = MoMoQueryRequest.builder()
                    .partnerCode(moMoConfig.getPartnerCode())
                    .accessKey(moMoConfig.getAccessKey())
                    .requestId(requestId)
                    .orderId(orderId)
                    .signature(signature)
                    .lang("vi")
                    .build();
            
            log.info("Querying MoMo transaction for orderId: {}", orderId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<MoMoQueryRequest> entity = new HttpEntity<>(request, headers);
            
            String url = moMoConfig.getEndpoint() + MoMoConfig.QUERY_TRANSACTION_URL;
            ResponseEntity<MoMoQueryResponse> response = restTemplate.postForEntity(
                    url, 
                    entity, 
                    MoMoQueryResponse.class
            );
            
            return response.getBody();
            
        } catch (Exception e) {
            log.error("Error querying MoMo transaction for orderId: {}", orderId, e);
            throw new BusinessException("Error querying MoMo transaction: " + e.getMessage());
        }
    }

    /**
     * Generate HMAC SHA256 signature
     * Based on MoMo security documentation
     */
    private String hmacSHA256(String data, String secretKey) {
        try {
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(
                    secretKey.getBytes(StandardCharsets.UTF_8), 
                    "HmacSHA256"
            );
            sha256_HMAC.init(secret_key);
            
            byte[] hash = sha256_HMAC.doFinal(data.getBytes(StandardCharsets.UTF_8));
            
            StringBuilder result = new StringBuilder();
            for (byte b : hash) {
                result.append(String.format("%02x", b));
            }
            
            return result.toString();
            
        } catch (Exception e) {
            throw new RuntimeException("Error generating HMAC SHA256 signature", e);
        }
    }

    /**
     * Extract order ID from MoMo orderId format: ORDER_{id}_{timestamp}
     */
    private Long extractOrderId(String momoOrderId) {
        try {
            String[] parts = momoOrderId.split("_");
            if (parts.length >= 2) {
                return Long.parseLong(parts[1]);
            }
            throw new BusinessException("Invalid MoMo orderId format: " + momoOrderId);
        } catch (NumberFormatException e) {
            throw new BusinessException("Invalid order ID in MoMo orderId: " + momoOrderId);
        }
    }
}

