package com.quickchaat.orderservice.service;

import com.quickchaat.common.common.PageResponse;
import com.quickchaat.orderservice.dto.Dtos.*;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.Events.*;
import com.quickchaat.orderservice.constants.OrderStatus;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface OrderService {

    OrderResponse place(Long customerId, @Valid PlaceOrderRequest request);

    OrderResponse cancel(AuthUser user, UUID id, String reason);

    OrderResponse updateStatus(AuthUser user, UUID id, @Valid StatusUpdateRequest request);

    void onInventoryReserved(InventoryReserved event);

    void onInventoryFailed(InventoryReservationFailed event);

    void onPaymentSuccessful(PaymentSuccessful event);

    void onPaymentFailed(PaymentFailed event);

    void onDeliveryAssigned(DeliveryAssigned event);

    void onPickedUp(OrderPickedUp event);

    void onDelivered(OrderDelivered event);

    DeliveryDetails deliveryDetails(UUID id);

    OrderResponse get(AuthUser user, UUID id);

    StatusResponse status(AuthUser user, UUID id);

    TrackingResponse tracking(AuthUser user, UUID id);

    PageResponse<OrderResponse> mine(Long customerId, OrderStatus status, Pageable pageable);

    PageResponse<OrderResponse> forRestaurant(AuthUser user, Long restaurantId,
                                              OrderStatus status, Pageable pageable);
}
