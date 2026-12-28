package com.quickchaat.delivery.controller;

import com.quickchaat.common.common.AuthUser;
import com.quickchaat.delivery.dto.Dtos.*;
import com.quickchaat.delivery.service.DeliveryService;
import jakarta.validation.Valid;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class DeliveryController {
    private static final String PARTNER = "hasRole('DELIVERY_PARTNER')";

    @Autowired
    private DeliveryService deliveryService;

    @PostMapping("/api/delivery-partners/register")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(PARTNER)
    public PartnerResponse register(@AuthenticationPrincipal AuthUser user,
                                    @Valid @RequestBody PartnerRequest request) {
        return deliveryService.register(user, request);
    }

    @GetMapping("/api/delivery-partners/me")
    @PreAuthorize(PARTNER)
    public PartnerResponse me(@AuthenticationPrincipal AuthUser user) {
        return deliveryService.me(user);
    }

    @PutMapping("/api/delivery-partners/me")
    @PreAuthorize(PARTNER)
    public PartnerResponse update(@AuthenticationPrincipal AuthUser user,
                                  @Valid @RequestBody PartnerRequest request) {
        return deliveryService.updateMe(user, request);
    }

    @PatchMapping("/api/delivery-partners/me/availability")
    @PreAuthorize(PARTNER)
    public PartnerResponse availability(@AuthenticationPrincipal AuthUser user,
                                        @RequestBody AvailabilityRequest request) {
        return deliveryService.setAvailable(user, request.available());
    }

    @PatchMapping("/api/delivery-partners/me/location")
    @PreAuthorize(PARTNER)
    public PartnerResponse location(@AuthenticationPrincipal AuthUser user,
                                    @Valid @RequestBody LocationRequest request) {
        return deliveryService.setLocation(user, request);
    }

    @GetMapping("/api/delivery-partners/me/deliveries")
    @PreAuthorize(PARTNER)
    public List<DeliveryResponse> mine(@AuthenticationPrincipal AuthUser user) {
        return deliveryService.myDeliveries(user);
    }

    @GetMapping("/api/deliveries/{id}")
    @PreAuthorize("isAuthenticated()")
    public DeliveryResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return deliveryService.get(user, id);
    }

    @GetMapping("/api/deliveries/order/{orderId}")
    @PreAuthorize("isAuthenticated()")
    public DeliveryResponse byOrder(@AuthenticationPrincipal AuthUser user,
                                    @PathVariable UUID orderId) {
        return deliveryService.byOrder(user, orderId);
    }

    @GetMapping("/api/deliveries/{id}/tracking")
    @PreAuthorize("isAuthenticated()")
    public TrackingResponse tracking(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return deliveryService.tracking(user, id);
    }

    @PostMapping("/api/deliveries/{id}/accept")
    @PreAuthorize(PARTNER)
    public DeliveryResponse accept(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return deliveryService.accept(user, id);
    }

    @PostMapping("/api/deliveries/{id}/pickup")
    @PreAuthorize(PARTNER)
    public DeliveryResponse pickup(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return deliveryService.pickup(user, id);
    }

    @PostMapping("/api/deliveries/{id}/complete")
    @PreAuthorize(PARTNER)
    public DeliveryResponse complete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return deliveryService.complete(user, id);
    }

    @PostMapping("/api/deliveries/{id}/cancel")
    @PreAuthorize(PARTNER)
    public DeliveryResponse cancel(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return deliveryService.cancel(user, id);
    }

    @PostMapping("/internal/deliveries/{orderId}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public void assign(@PathVariable UUID orderId) {
        deliveryService.assignInternal(orderId);
    }
}
