package com.quickchaat.orderservice.dto;

import com.quickchaat.orderservice.constants.OrderStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record AddCartItemRequest(@NotNull Long restaurantId,
                                         @NotNull Long menuItemId,
                                         @NotBlank String name,
                                         @NotNull @Positive BigDecimal unitPrice,
                                         @Min(1) @Max(50) int quantity){
    }

    public record CancelRequest(String reason){
    }

    public record CartItem(Long restaurantId,
                               Long menuItemId,
                               String name,
                               BigDecimal unitPrice,
                               int quantity){
    }

    public record CartResponse(Long restaurantId,
                                   List<CartItem> items,
                                   BigDecimal subtotal){
    }

    public record DeliveryDetails(UUID orderId,
                                      Long customerId,
                                      Long restaurantId,
                                      String deliveryAddress){
    }

    public record InitiatePaymentRequest(UUID orderId,
                                             Long customerId,
                                             BigDecimal amount){
    }

    public record OrderItemResponse(Long menuItemId,
                                        String name,
                                        BigDecimal unitPrice,
                                        int quantity){
    }

    public record OrderResponse(UUID id,
                                    Long customerId,
                                    Long restaurantId,
                                    OrderStatus status,
                                    BigDecimal total,
                                    String deliveryAddress,
                                    String cancelReason,
                                    Instant createdAt,
                                    List<OrderItemResponse> items){
    }

    public record OrderSearchRequest(OrderStatus status){
    }

    public record PaymentResponse(UUID paymentId,
                                      String status){
    }

    public record PlaceOrderRequest(@NotBlank String deliveryAddress){
    }

    public record QuantityRequest(@Min(1) @Max(50) int quantity){
    }

    public record RestaurantInfo(Long id, Long ownerId, String name, boolean open, boolean approved) {
    }

    public record StatusResponse(UUID orderId,
                                     OrderStatus status){
    }

    public record StatusUpdateRequest(@NotNull OrderStatus status,
                                          String note){
    }

    public record TrackingEvent(OrderStatus status,
                                    String note,
                                    Instant at){
    }

    public record TrackingResponse(UUID orderId,
                                       OrderStatus current,
                                       List<TrackingEvent> timeline){
    }

    public record ValidateRequest(Long restaurantId, List<Long> menuItemIds) {
    }

    public record ValidatedItem(Long menuItemId, String name, BigDecimal price, boolean available) {
    }
}
