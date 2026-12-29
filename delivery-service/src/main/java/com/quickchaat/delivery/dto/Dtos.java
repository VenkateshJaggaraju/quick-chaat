package com.quickchaat.delivery.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;
import java.util.List;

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

    public record DeliveryDetails(UUID orderId, Long customerId, Long restaurantId, String deliveryAddress,
                                  List<OrderItemInfo> items) {
    }

    public record OrderItemInfo(Long menuItemId, String name, int quantity) {
    }

    public record CustomerInfo(Long id, String email) {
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

    public record CustomerReviewResponse(Long deliveryId, String customerEmail,
                                         List<OrderItemInfo> products, Integer partnerRating,
                                         Integer restaurantRating, String comment, Instant createdAt) {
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
