package com.quickchaat.delivery.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record AssignRequest(@NotNull UUID orderId) {
    }

    public record AvailabilityRequest(boolean available) {
    }

    public record DeliveryDetails(UUID orderId, Long customerId, Long restaurantId, String deliveryAddress) {
    }

    public record DeliveryResponse(Long id, UUID orderId, String status, Long partnerId,
                                       String pickupAddress, String dropAddress, Instant createdAt) {
    }

    public record Location(Long id, String name, String address, Double latitude, Double longitude) {
    }

    public record LocationRequest(@DecimalMin("-90") @DecimalMax("90") double latitude,
                                      @DecimalMin("-180") @DecimalMax("180") double longitude) {
    }

    public record PartnerRequest(@NotBlank String vehicleType,
                                     String name,
                                     String phone) {
    }

    public record PartnerResponse(Long id, Long userId, String name, String vehicleType,
                                      String phone, boolean available, Double latitude, Double longitude) {
    }

    public record RatingSummary(Double average, long count) {
    }

    public record RestaurantInfo(Long id, Long ownerId) {
    }

    public record ReviewRequest(@NotNull @Min(1) @Max(5) Integer partnerRating,
                                @NotNull @Min(1) @Max(5) Integer restaurantRating,
                                @Size(max = 500) String comment) {
    }

    public record ReviewResponse(Integer partnerRating, Integer restaurantRating, String comment) {
    }

    public record TrackingResponse(Long deliveryId, UUID orderId, String status, Double partnerLatitude,
                                       Double partnerLongitude, Instant locationUpdatedAt,
                                       Double pickupLatitude, Double pickupLongitude) {
    }
}
