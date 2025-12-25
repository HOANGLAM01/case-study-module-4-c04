package com.fooddelivery.service;

import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.Payment;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.OrderRepository;
import com.fooddelivery.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    public Payment createPayment(Long orderId, Payment.PaymentMethod method) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));

        Payment payment = Payment.builder()
                .order(order)
                .paymentMethod(method)
                .amount(order.getTotalAmount())
                .status(Payment.PaymentStatus.PENDING)
                .build();

        payment = paymentRepository.save(payment);
        log.info("Payment created: {} for order: {}", payment.getId(), orderId);

        return payment;
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", id));
    }

    public Payment getPaymentByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment for order", orderId));
    }

    public Payment updatePaymentStatusByOrderId(Long orderId, Payment.PaymentStatus status, String transactionId) {
        Payment payment = getPaymentByOrderId(orderId);

        payment.setStatus(status);
        if (transactionId != null) {
            payment.setTransactionId(transactionId);
        }

        if (status == Payment.PaymentStatus.COMPLETED) {
            payment.setPaidAt(LocalDateTime.now());
        }

        payment = paymentRepository.save(payment);
        log.info("Payment status updated for order {}: {}", orderId, status);

        return payment;
    }

    public Payment completePayment(Long paymentId, String transactionId) {
        Payment payment = getPaymentById(paymentId);

        if (payment.getStatus() != Payment.PaymentStatus.PENDING) {
            throw new BusinessException("Payment cannot be completed in current status");
        }

        payment.setStatus(Payment.PaymentStatus.COMPLETED);
        payment.setTransactionId(transactionId);

        // Update order status when payment is completed
        Order order = payment.getOrder();
        order.setStatus(Order.OrderStatus.CONFIRMED);
        orderRepository.save(order);

        payment = paymentRepository.save(payment);
        log.info("Payment completed: {} with transaction: {}", paymentId, transactionId);

        return payment;
    }

    public Payment failPayment(Long paymentId, String reason) {
        Payment payment = getPaymentById(paymentId);

        if (payment.getStatus() != Payment.PaymentStatus.PENDING) {
            throw new BusinessException("Payment cannot be failed in current status");
        }

        payment.setStatus(Payment.PaymentStatus.FAILED);
        payment.setNotes(reason);

        payment = paymentRepository.save(payment);
        log.info("Payment failed: {} with reason: {}", paymentId, reason);

        return payment;
    }

    public Payment savePayment(Payment payment) {
        payment = paymentRepository.save(payment);
        log.info("Payment saved: {}", payment.getId());
        return payment;
    }

    public Payment processCODPayment(Long paymentId) {
        return completePayment(paymentId, "COD-PENDING");
    }

    public String generateVNPayPaymentUrl(Long paymentId, String returnUrl) {
        Payment payment = getPaymentById(paymentId);
        // Stub implementation - in production, this would integrate with VNPay API
        log.info("Generating VNPay URL for payment: {}", paymentId);
        return "https://sandbox.vnpayment.vn/paygate/pay.html?vnp_TxnRef=" + paymentId;
    }

    public String generateMoMoPaymentUrl(Long paymentId, String returnUrl) {
        Payment payment = getPaymentById(paymentId);
        // Stub implementation - in production, this would integrate with MoMo API
        log.info("Generating MoMo URL for payment: {}", paymentId);
        return "https://test-payment.momo.vn/w/api/pay/confirm/" + paymentId;
    }

    public Payment verifyVNPayCallback(String vnpResponseCode, String transactionId) {
        // Stub implementation - in production, this would verify VNPay callback
        if ("00".equals(vnpResponseCode)) {
            log.info("VNPay callback verified: {}", transactionId);
            return null;
        }
        throw new BusinessException("Invalid VNPay response");
    }
}
