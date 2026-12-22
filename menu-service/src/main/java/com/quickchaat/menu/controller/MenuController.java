package com.quickchaat.menu.controller;

import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.PageResponse;
import com.quickchaat.menu.dto.Dtos.*;
import com.quickchaat.menu.service.MenuService;
import jakarta.validation.Valid;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class MenuController {
    @Autowired
    private MenuService menuService;

    private static final String OWNER = "hasAnyRole('RESTAURANT_OWNER','ADMIN')";

    @PostMapping("/api/restaurants/{restaurantId}/categories")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(OWNER)
    public CategoryResponse createCategory(@AuthenticationPrincipal AuthUser user,
                                           @PathVariable Long restaurantId,
                                           @Valid @RequestBody CategoryRequest request) {
        return menuService.createCategory(user, restaurantId, request);
    }

    @GetMapping("/api/restaurants/{restaurantId}/categories")
    public List<CategoryResponse> categories(@PathVariable Long restaurantId) {
        return menuService.listCategories(restaurantId);
    }

    @PostMapping("/api/restaurants/{restaurantId}/menu-items")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(OWNER)
    public MenuItemResponse add(@AuthenticationPrincipal AuthUser user,
                                @PathVariable Long restaurantId,
                                @Valid @RequestBody MenuItemRequest request) {
        return menuService.addItem(user, restaurantId, request);
    }

    @GetMapping("/api/restaurants/{restaurantId}/menu")
    public List<MenuItemResponse> menu(@PathVariable Long restaurantId) {
        return menuService.menu(restaurantId);
    }

    @PostMapping("/api/menu-items/search")
    public PageResponse<MenuItemResponse> search(@RequestBody MenuSearchRequest request,
                                                 Pageable pageable) {
        return menuService.search(request.q(), request.restaurantId(), request.available(),
                request.maxPrice(), pageable);
    }

    @GetMapping("/api/menu-items/{id}")
    public MenuItemResponse get(@PathVariable Long id) {
        return menuService.get(id);
    }

    @PutMapping("/api/menu-items/{id}")
    @PreAuthorize(OWNER)
    public MenuItemResponse update(@AuthenticationPrincipal AuthUser user,
                                   @PathVariable Long id,
                                   @Valid @RequestBody MenuItemRequest request) {
        return menuService.update(user, id, request);
    }

    @DeleteMapping("/api/menu-items/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize(OWNER)
    public void delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        menuService.delete(user, id);
    }

    @PatchMapping("/api/menu-items/{id}/availability")
    @PreAuthorize(OWNER)
    public MenuItemResponse availability(@AuthenticationPrincipal AuthUser user,
                                         @PathVariable Long id,
                                         @RequestBody AvailabilityRequest request) {
        return menuService.setAvailability(user, id, request.available());
    }

    @PatchMapping("/api/menu-items/{id}/price")
    @PreAuthorize(OWNER)
    public MenuItemResponse price(@AuthenticationPrincipal AuthUser user,
                                  @PathVariable Long id,
                                  @Valid @RequestBody PriceRequest request) {
        return menuService.setPrice(user, id, request.price());
    }

    @PostMapping("/internal/menu-items/validate")
    public List<ValidatedItem> validate(@RequestBody ValidateRequest request) {
        return menuService.validate(request);
    }
}
