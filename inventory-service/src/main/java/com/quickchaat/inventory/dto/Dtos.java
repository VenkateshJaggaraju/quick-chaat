package com.quickchaat.inventory.dto;

import jakarta.validation.constraints.*;

import java.util.List;
import java.util.UUID;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record AdjustRequest(int delta) {
    }

    public record CreateInventoryRequest(@NotNull Long menuItemId, @NotNull Long restaurantId, @Min(0) int quantity,
                                         @Min(0) Integer lowStockThreshold) {
    }

    public record InventoryResponse(Long menuItemId, Long restaurantId, int quantity, int reserved, int available,
                                    int lowStockThreshold) {
    }

    public record ReserveLine(@NotNull Long menuItemId, @Min(1) int quantity) {
    }

    public record ReserveRequest(@NotNull UUID orderId, @NotEmpty List<ReserveLine> lines) {
    }

    public record ReserveResponse(UUID reservationId, String status) {
    }

    public record UpdateInventoryRequest(@Min(0) int quantity, @Min(0) Integer lowStockThreshold) {
    }
}
