package com.quickchaat.menu.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

import com.quickchaat.menu.model.QuantityUnit;

public final class Dtos {
    private Dtos() {
    }

    public record CategoryRequest(@NotBlank String name, Integer sortOrder) {
    }

    public record CategoryResponse(Long id, Long restaurantId, String name, int sortOrder) {
    }

    public record MenuItemRequest(@NotBlank String name, String description, @NotNull @PositiveOrZero BigDecimal price,
                                  Long categoryId, String imageUrl, @PositiveOrZero Integer quantity,
                                  QuantityUnit quantityUnit) {
    }

    public record AvailabilityRequest(boolean available) {
    }

    public record PriceRequest(@NotNull @PositiveOrZero BigDecimal price) {
    }

    public record MenuSearchRequest(String q, Long restaurantId, Boolean available, BigDecimal maxPrice) {
    }

    public record MenuItemResponse(Long id, Long restaurantId, String name, String description, BigDecimal price,
                                   int quantity, QuantityUnit quantityUnit, boolean available, String category,
                                   String imageUrl) {
    }

    public record ValidateRequest(Long restaurantId, List<Long> menuItemIds) {
    }

    public record ValidatedItem(Long menuItemId, String name, BigDecimal price, boolean available) {
    }
}
