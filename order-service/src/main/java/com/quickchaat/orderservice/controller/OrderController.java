package com.quickchaat.orderservice.controller;

import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.PageResponse;
import com.quickchaat.orderservice.constants.OrderStatus;
import com.quickchaat.orderservice.dto.Dtos.*;
import com.quickchaat.orderservice.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
public class OrderController {
    @Autowired
    private OrderService orderService;

    @PostMapping("/api/orders")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderResponse place(@AuthenticationPrincipal AuthUser user,
                               @Valid @RequestBody PlaceOrderRequest request) {
        return orderService.place(user.id(), request);
    }

    @PostMapping("/api/orders/search")
    @PreAuthorize("hasRole('CUSTOMER')")
    public PageResponse<OrderResponse> mine(@AuthenticationPrincipal AuthUser user,
                                            @RequestBody(required = false) OrderSearchRequest request,
                                            Pageable pageable) {
        return orderService.mine(user.id(), request == null ? null : request.status(), pageable);
    }

    @GetMapping("/api/orders/{orderId}")
    @PreAuthorize("isAuthenticated()")
    public OrderResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable UUID orderId) {
        return orderService.get(user, orderId);
    }

    @GetMapping("/api/orders/{orderId}/status")
    @PreAuthorize("isAuthenticated()")
    public StatusResponse status(@AuthenticationPrincipal AuthUser user, @PathVariable UUID orderId) {
        return orderService.status(user, orderId);
    }

    @GetMapping("/api/orders/{orderId}/tracking")
    @PreAuthorize("isAuthenticated()")
    public TrackingResponse tracking(@AuthenticationPrincipal AuthUser user, @PathVariable UUID orderId) {
        return orderService.tracking(user, orderId);
    }

    @PostMapping("/api/orders/{orderId}/cancel")
    @PreAuthorize("hasAnyRole('CUSTOMER','ADMIN')")
    public OrderResponse cancel(@AuthenticationPrincipal AuthUser user, @PathVariable UUID orderId,
                                @RequestBody(required = false) CancelRequest request) {
        return orderService.cancel(user, orderId, request == null ? null : request.reason());
    }

    @PostMapping("/api/orders/restaurant/{restaurantId}/search")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER','ADMIN')")
    public PageResponse<OrderResponse> forRestaurant(@AuthenticationPrincipal AuthUser user, @PathVariable Long restaurantId,
                                                     @RequestBody(required = false) OrderSearchRequest request, Pageable pageable) {
        return orderService.forRestaurant(user, restaurantId, request == null ? null : request.status(), pageable);
    }

    /**
     * Feign target for Delivery Service (not routed by the gateway).
     */
    @GetMapping("/internal/orders/{orderId}/delivery-details")
    public DeliveryDetails deliveryDetails(@PathVariable UUID orderId) {
        return orderService.deliveryDetails(orderId);
    }

    @PatchMapping("/api/orders/{orderId}/status")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER','ADMIN')")
    public OrderResponse updateStatus(@AuthenticationPrincipal AuthUser user, @PathVariable UUID orderId,
                                      @Valid @RequestBody StatusUpdateRequest request) {
        return orderService.updateStatus(user, orderId, request);
    }
}
