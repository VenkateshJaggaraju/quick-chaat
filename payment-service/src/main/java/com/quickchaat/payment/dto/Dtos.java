package com.quickchaat.payment.dto;

import com.quickchaat.payment.constants.PaymentStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record InitiateRequest(@NotNull UUID orderId, @NotNull Long customerId,
                                      @NotNull @Positive BigDecimal amount) {
    }

    public record InitiateResponse(UUID paymentId, String status) {
    }

    public record PaymentResponse(UUID id, UUID orderId, Long customerId, BigDecimal amount, PaymentStatus status,
                                      String providerRef, Instant createdAt) {
    }

    public record VerifyRequest(boolean success, String providerRef) {
    }

    public record WebhookRequest(@NotNull UUID paymentId, boolean success, String providerRef) {
    }
}
