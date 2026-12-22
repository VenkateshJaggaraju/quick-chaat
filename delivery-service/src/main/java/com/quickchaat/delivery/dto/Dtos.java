package com.quickchaat.delivery.dto;

import jakarta.validation.constraints.*;

import java.time.Instant;
import java.util.UUID;

public final class Dtos {
    private Dtos() {
    }

    public record PartnerRequest(@NotBlank String vehicleType,
                                 String name,
                                 String phone) {
    }

    public record AvailabilityRequest(boolean available) {
    }

    public record LocationRequest(@DecimalMin("-90") @DecimalMax("90") double latitude,
                                  @DecimalMin("-180") @DecimalMax("180") double longitude) {
    }

    public record PartnerResponse(Long id, Long userId, String name, String vehicleType,
                                  String phone, boolean available, Double latitude, Double longitude) {
    }

    public record DeliveryResponse(Long id, UUID orderId, String status, Long partnerId,
                                   String pickupAddress, String dropAddress, Instant createdAt) {
    }

    public record TrackingResponse(Long deliveryId, UUID orderId, String status, Double partnerLatitude,
                                   Double partnerLongitude, Instant locationUpdatedAt,
                                   Double pickupLatitude, Double pickupLongitude) {
    }

    public record AssignRequest(@NotNull UUID orderId) {
    }
}
