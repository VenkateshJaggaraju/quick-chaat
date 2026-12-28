package com.quickchaat.restaurant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.PageResponse;
import com.quickchaat.restaurant.constants.RestaurantApproval;
import com.quickchaat.restaurant.dto.Dtos.*;
import com.quickchaat.restaurant.service.RestaurantService;
import jakarta.validation.Valid;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class RestaurantController {
    @Autowired
    private RestaurantService restaurantService;

    @PostMapping("/api/restaurants")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER','ADMIN')")
    public RestaurantResponse register(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody RestaurantRequest request) {
        return restaurantService.register(user, request);
    }

    @PostMapping("/api/restaurants/filter")
    public PageResponse<RestaurantResponse> list(@AuthenticationPrincipal AuthUser user,
                                                 @RequestBody(required = false) RestaurantSearchRequest request,
                                                 Pageable pageable) {
        RestaurantSearchRequest filters = request == null ? new RestaurantSearchRequest(null, null, null, null) : request;
        return restaurantService.search(user, filters.q(), filters.cuisine(), filters.open(), filters.approval(), pageable);
    }

    @PostMapping("/api/restaurants/search")
    public PageResponse<RestaurantResponse> search(@AuthenticationPrincipal AuthUser user,
                                                   @RequestBody RestaurantSearchRequest request, Pageable pageable) {
        return restaurantService.search(user, request.q(), request.cuisine(), request.open(), request.approval(), pageable);
    }

    @GetMapping("/api/restaurants/customer")
    @PreAuthorize("hasRole('CUSTOMER')")
    public PageResponse<RestaurantResponse> allRestaurantsForCustomer(@AuthenticationPrincipal AuthUser user, Pageable pageable) {
        return restaurantService.search(user, null, null, null, null, pageable);
    }

    @PostMapping("/api/restaurants/nearby")
    public List<RestaurantResponse> nearby(@Valid @RequestBody NearbyRequest request) {
        double radiusKm = request.radiusKm() == null ? 5 : request.radiusKm();
        int limit = request.limit() == null ? 20 : request.limit();
        return restaurantService.nearby(request.lat(), request.lng(), Math.min(radiusKm, 50), Math.min(limit, 50));
    }

    @GetMapping("/api/restaurants/owner/me")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public List<RestaurantResponse> mine(@AuthenticationPrincipal AuthUser user) {
        return restaurantService.mine(user.id());
    }

    @GetMapping("/api/restaurants/{id}")
    public RestaurantResponse get(@PathVariable Long id) {
        return restaurantService.get(id);
    }

    @PutMapping("/api/restaurants/{id}")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER','ADMIN')")
    public RestaurantResponse update(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
                                     @Valid @RequestBody RestaurantRequest request) {
        return restaurantService.update(user, id, request);
    }

    @PatchMapping("/api/restaurants/{id}/availability")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public RestaurantResponse availability(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
                                           @RequestBody AvailabilityRequest request) {
        return restaurantService.setOpen(user, id, request.open());
    }

    @PatchMapping("/api/restaurants/{id}/approval")
    @PreAuthorize("hasRole('ADMIN')")
    public RestaurantResponse approval(@PathVariable Long id, @RequestBody ApprovalRequest request) {
        return restaurantService.review(id, request.approved(), request.reason());
    }

    // ---- internal (Feign) ----
    @GetMapping("/internal/restaurants/{id}")
    public RestaurantInfo info(@PathVariable Long id) {
        return restaurantService.info(id);
    }

    @GetMapping("/internal/restaurants/{id}/location")
    public Location location(@PathVariable Long id) {
        return restaurantService.location(id);
    }
}
