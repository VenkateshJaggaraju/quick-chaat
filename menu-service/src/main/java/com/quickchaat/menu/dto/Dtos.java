package com.quickchaat.menu.dto;

import com.quickchaat.menu.constants.QuantityUnit;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record AvailabilityRequest(boolean available) {
    }

    public record CategoryRequest(@NotBlank String name, Integer sortOrder) {
    }

    public record CategoryResponse(Long id, Long restaurantId, String name, int sortOrder) {
    }

    public record MenuItemRequest(@NotBlank String name, String description, @NotNull @PositiveOrZero BigDecimal price,
                                      Long categoryId, String imageUrl, @PositiveOrZero Integer quantity,
                                      QuantityUnit quantityUnit) {
    }

    public record MenuItemResponse(Long id, Long restaurantId, String name, String description, BigDecimal price,
                                       int quantity, QuantityUnit quantityUnit, boolean available, String category,
                                       String imageUrl) {
    }

    public record MenuSearchRequest(String q, Long restaurantId, Boolean available, BigDecimal maxPrice) {
    }

    public record PriceRequest(@NotNull @PositiveOrZero BigDecimal price) {
    }

    public record RestaurantInfo(Long id, Long ownerId, String name, boolean open, boolean approved) {
    }

    public record ValidateRequest(Long restaurantId, List<Long> menuItemIds) {
    }

    public record ValidatedItem(Long menuItemId, String name, BigDecimal price, boolean available) {
    }
}
