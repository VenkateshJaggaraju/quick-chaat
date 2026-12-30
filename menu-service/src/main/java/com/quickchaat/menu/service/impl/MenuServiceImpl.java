package com.quickchaat.menu.service.impl;

import com.quickchaat.menu.constants.QuantityUnit;

import com.quickchaat.menu.service.MenuService;
import com.quickchaat.menu.specification.MenuSpecs;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import com.quickchaat.common.common.*;
import com.quickchaat.menu.client.RestaurantClient;
import com.quickchaat.menu.model.*;
import com.quickchaat.menu.dto.Dtos.*;
import com.quickchaat.menu.mapper.MenuMapper;
import com.quickchaat.menu.repo.*;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MenuServiceImpl implements MenuService {
    @Autowired
    private CategoryRepository categoryRepository;
    @Autowired
    private MenuItemRepository menuItemRepository;
    @Autowired
    private RestaurantClient restaurantClient;
    @Autowired
    private MenuMapper menuMapper;

    /**
     * Only the owning restaurant owner (or an admin) may change a menu.
     */
    private void assertOwner(AuthUser user, Long restaurantId) {
        if ("ADMIN".equals(user.role())) return;
        if (!user.id().equals(restaurantClient.get(restaurantId).ownerId()))
            throw ApiException.forbidden("Not your restaurant");
    }

    private MenuItem findItem(Long id) {
        return menuItemRepository.findById(id).orElseThrow(() -> ApiException.notFound("Menu item not found"));
    }

    @Caching(evict = {
        @CacheEvict(cacheNames = "menuCategories", key = "#restaurantId"),
        @CacheEvict(cacheNames = "restaurantMenus", key = "#restaurantId")
    })
    public CategoryResponse createCategory(AuthUser user, Long restaurantId, CategoryRequest request) {
        assertOwner(user, restaurantId);
        if (categoryRepository.existsByRestaurantIdAndNameIgnoreCase(restaurantId, request.name()))
            throw ApiException.conflict("Category already exists");
        Category category = new Category();
        category.setRestaurantId(restaurantId);
        category.setName(request.name());
        category.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        return menuMapper.toResponse(categoryRepository.save(category));
    }

    @Transactional(readOnly = true)
    @Cacheable(cacheNames = "menuCategories", key = "#restaurantId")
    public List<CategoryResponse> listCategories(Long restaurantId) {
        return categoryRepository.findByRestaurantIdOrderBySortOrderAscNameAsc(restaurantId).stream().map(menuMapper::toResponse).toList();
    }

    @CacheEvict(cacheNames = "restaurantMenus", key = "#restaurantId")
    public MenuItemResponse addItem(AuthUser user, Long restaurantId, MenuItemRequest request) {
        assertOwner(user, restaurantId);
        MenuItem item = new MenuItem();
        item.setRestaurantId(restaurantId);
        apply(item, request);
        return menuMapper.toResponse(menuItemRepository.save(item));
    }

    @Caching(evict = {
        @CacheEvict(cacheNames = "menuItems", key = "#id"),
        @CacheEvict(cacheNames = "restaurantMenus", allEntries = true)
    })
    public MenuItemResponse update(AuthUser user, Long id, MenuItemRequest request) {
        MenuItem item = findItem(id);
        assertOwner(user, item.getRestaurantId());
        apply(item, request);
        return menuMapper.toResponse(item);
    }

    @Caching(evict = {
        @CacheEvict(cacheNames = "menuItems", key = "#id"),
        @CacheEvict(cacheNames = "restaurantMenus", allEntries = true)
    })
    public void delete(AuthUser user, Long id) {
        MenuItem item = findItem(id);
        assertOwner(user, item.getRestaurantId());
        menuItemRepository.delete(item);
    }

    @Caching(evict = {
        @CacheEvict(cacheNames = "menuItems", key = "#id"),
        @CacheEvict(cacheNames = "restaurantMenus", allEntries = true)
    })
    public MenuItemResponse setAvailability(AuthUser user, Long id, boolean available) {
        MenuItem item = findItem(id);
        assertOwner(user, item.getRestaurantId());
        item.setAvailable(available);
        return menuMapper.toResponse(item);
    }

    @Caching(evict = {
        @CacheEvict(cacheNames = "menuItems", key = "#id"),
        @CacheEvict(cacheNames = "restaurantMenus", allEntries = true)
    })
    public MenuItemResponse setPrice(AuthUser user, Long id, BigDecimal price) {
        MenuItem item = findItem(id);
        assertOwner(user, item.getRestaurantId());
        item.setPrice(price);
        return menuMapper.toResponse(item);
    }

    private void apply(MenuItem item, MenuItemRequest request) {
        item.setName(request.name());
        item.setDescription(request.description());
        item.setPrice(request.price());
        item.setQuantity(request.quantity() == null ? 0 : request.quantity());
        item.setQuantityUnit(request.quantityUnit() == null ? QuantityUnit.serving : request.quantityUnit());
        item.setImageUrl(request.imageUrl());
        if (request.categoryId() != null) {
            Category c = categoryRepository.findById(request.categoryId()).orElseThrow(() -> ApiException.badRequest("Unknown category"));
            if (!c.getRestaurantId().equals(item.getRestaurantId()))
                throw ApiException.badRequest("Category belongs to another restaurant");
            item.setCategory(c);
        }
    }

    @Transactional(readOnly = true)
    @Cacheable(cacheNames = "menuItems", key = "#id")
    public MenuItemResponse get(Long id) {
        return menuMapper.toResponse(findItem(id));
    }

    @Transactional(readOnly = true)
    @Cacheable(cacheNames = "restaurantMenus", key = "#restaurantId")
    public List<MenuItemResponse> menu(Long restaurantId) {
        return menuItemRepository.findByRestaurantIdOrderByIdAsc(restaurantId).stream().map(menuMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MenuItemResponse> search(String q, Long restaurantId, Boolean available, BigDecimal maxPrice, Pageable pageable) {
        return PageResponse.of(menuItemRepository.findAll(MenuSpecs.search(q, restaurantId, available, maxPrice), pageable).map(menuMapper::toResponse));
    }

    /**
     * Used by Order Service at checkout: authoritative names, prices and availability. Unknown ids come back as unavailable.
     */
    @Transactional(readOnly = true)
    public List<ValidatedItem> validate(ValidateRequest request) {
        var found = menuItemRepository
                                .findByRestaurantIdAndIdIn(request.restaurantId(), request.menuItemIds())
                                .stream()
                                .map(menuMapper::toValidated)
                                .toList();

        var foundIds = found.stream().map(ValidatedItem::menuItemId).toList();
        var missing = request
                        .menuItemIds()
                        .stream()
                        .filter(id -> !foundIds.contains(id))
                        .map(id -> new ValidatedItem(id, "Unknown item", BigDecimal.ZERO, false))
                        .toList();

        return java.util.stream.Stream.concat(found.stream(), missing.stream()).toList();
    }
}
