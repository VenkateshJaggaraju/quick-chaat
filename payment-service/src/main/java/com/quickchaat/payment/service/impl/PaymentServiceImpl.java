package com.quickchaat.payment.service.impl;

import com.quickchaat.common.common.ApiException;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.EventPublisher;
import com.quickchaat.common.common.Events;
import com.quickchaat.common.common.PageResponse;
import com.quickchaat.common.common.Topology;
import com.quickchaat.payment.dto.Dtos.InitiateRequest;
import com.quickchaat.payment.dto.Dtos.InitiateResponse;
import com.quickchaat.payment.dto.Dtos.PaymentResponse;
import com.quickchaat.payment.dto.Dtos.WebhookRequest;
import com.quickchaat.payment.mapper.PaymentMapper;
import com.quickchaat.payment.model.Payment;
import com.quickchaat.payment.constants.PaymentStatus;
import com.quickchaat.payment.repo.PaymentRepository;
import com.quickchaat.payment.service.PaymentService;
import java.time.Instant;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Mock provider. Replace the capture/refund behavior with provider calls as needed. */
@Service
@Slf4j
@Transactional
public class PaymentServiceImpl implements PaymentService {
    @Autowired
    private PaymentRepository paymentRepository;
    @Autowired
    private PaymentMapper paymentMapper;
    @Autowired
    private EventPublisher eventPublisher;

    @Override
    public InitiateResponse initiate(InitiateRequest request) {
        Payment payment = paymentRepository.findByOrderId(request.orderId())
                .orElseGet(() -> paymentRepository.save(paymentMapper.toPayment(request)));
        eventPublisher.publish(Topology.PAYMENT_INITIATED, new Events.PaymentInitiated(
                payment.getOrderId(), payment.getId(), payment.getCustomerId(), payment.getAmount()));
        return paymentMapper.toInitiateResponse(payment);
    }

    @Override
    public PaymentResponse verify(AuthUser caller, UUID paymentId, boolean success, String providerRef) {
        Payment payment = find(paymentId);
        if (caller != null && "CUSTOMER".equals(caller.role())
                && !payment.getCustomerId().equals(caller.id())) {
            throw ApiException.forbidden("Not your payment");
        }
        return paymentMapper.toResponse(complete(payment, success, providerRef));
    }

    /** Repeated webhook or verify calls on a finished payment are no-ops. */
    @Override
    public Payment complete(Payment payment, boolean success, String providerRef) {
        if (payment.getStatus() != PaymentStatus.INITIATED) return payment;

        payment.setUpdatedAt(Instant.now());
        payment.setProviderRef(providerRef != null ? providerRef : "mock_" + UUID.randomUUID());
        if (success) {
            payment.setStatus(PaymentStatus.SUCCESS);
            eventPublisher.publish(Topology.PAYMENT_SUCCESS,
                    new Events.PaymentSuccessful(payment.getOrderId(), payment.getId()));
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Declined by provider");
            eventPublisher.publish(Topology.PAYMENT_FAILED,
                    new Events.PaymentFailed(payment.getOrderId(), payment.getFailureReason()));
        }
        return payment;
    }

    /** TODO: verify the provider signature before trusting the webhook. */
    @Override
    public PaymentResponse webhook(WebhookRequest request) {
        return paymentMapper.toResponse(
                complete(find(request.paymentId()), request.success(), request.providerRef()));
    }

    @Override
    public PaymentResponse refund(UUID paymentId) {
        Payment payment = find(paymentId);
        if (payment.getStatus() == PaymentStatus.REFUNDED) return paymentMapper.toResponse(payment);
        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw ApiException.conflict("Only successful payments can be refunded");
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setUpdatedAt(Instant.now());
        log.info("Refunded {} for order {}", payment.getAmount(), payment.getOrderId());
        return paymentMapper.toResponse(payment);
    }

    /** Saga compensation: OrderCancelled(refundRequired=true). */
    @Override
    public void refundForOrder(UUID orderId) {
        paymentRepository.findByOrderId(orderId)
                .filter(payment -> payment.getStatus() == PaymentStatus.SUCCESS)
                .ifPresent(payment -> refund(payment.getId()));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse get(UUID id) {
        return paymentMapper.toResponse(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse byOrder(UUID orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> ApiException.notFound("No payment for order"));
        return paymentMapper.toResponse(payment);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<PaymentResponse> history(Long customerId, Pageable pageable) {
        return PageResponse.of(paymentRepository.findByCustomerId(customerId, pageable)
                .map(paymentMapper::toResponse));
    }

    private Payment find(UUID id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Payment not found"));
    }
}
