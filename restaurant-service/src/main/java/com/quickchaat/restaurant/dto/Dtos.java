package com.quickchaat.restaurant.dto;

import com.quickchaat.restaurant.constants.RestaurantApproval;
import jakarta.validation.constraints.*;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record ApprovalRequest(boolean approved, String reason) {
    }

    public record AvailabilityRequest(boolean open) {
    }

    public record Location(Long id, String name, String address, Double latitude, Double longitude) {
    }

    public record NearbyRequest(@NotNull Double lat, @NotNull Double lng, Double radiusKm, Integer limit) {
    }

    public record RestaurantInfo(Long id, Long ownerId, String name, boolean open, boolean approved) {
    }

    public record RestaurantRequest(@NotBlank String name, String cuisine, @NotBlank String address, Double latitude,
                                        Double longitude, String imageUrl, Long ownerId) {
    }

    public record RestaurantResponse(Long id, Long ownerId, String name, String cuisine, String address,
                                         String latitude, String longitude,
                                         String imageUrl, boolean open, RestaurantApproval approvalStatus, Double distanceKm) {
            public RestaurantResponse withDistance(double d) {
                return new RestaurantResponse(id, ownerId, name, cuisine, address, latitude, longitude, imageUrl, open, approvalStatus,
                        Math.round(d * 10) / 10.0);
            }
    }

    public record RestaurantSearchRequest(String q, String cuisine, Boolean open, RestaurantApproval approval) {
    }
}
