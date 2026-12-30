package com.quickchaat.restaurant.service.impl;

import com.quickchaat.restaurant.service.RestaurantService;
import com.quickchaat.restaurant.specification.RestaurantSpecs;
import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.*;
import com.quickchaat.restaurant.model.Restaurant;
import com.quickchaat.restaurant.constants.RestaurantApproval;
import com.quickchaat.restaurant.dto.Dtos.*;
import com.quickchaat.restaurant.mapper.RestaurantMapper;
import com.quickchaat.restaurant.repo.*;

import java.util.Comparator;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RestaurantServiceImpl implements RestaurantService {
    @Autowired
    private RestaurantRepository restaurantRepository;
    @Autowired
    private RestaurantMapper restaurantMapper;

    private Restaurant find(Long id) {
        return restaurantRepository.findById(id).orElseThrow(() -> ApiException.notFound("Restaurant not found"));
    }

    private boolean admin(AuthUser user) {
        return user != null && "ADMIN".equals(user.role());
    }

    private void assertOwnerOrAdmin(AuthUser user, Restaurant restaurant) {
        if (!admin(user) && !restaurant.getOwnerId().equals(user.id())) throw ApiException.forbidden("Not your restaurant");
    }

    public RestaurantResponse register(AuthUser user, RestaurantRequest request) {
        Restaurant r = restaurantMapper.toEntity(request);
        if (admin(user)) {
            r.setOwnerId(request.ownerId() != null ? request.ownerId() : user.id());
            r.setApprovalStatus(RestaurantApproval.APPROVED);
        } // admin-created restaurants skip review
        else r.setOwnerId(user.id());
        return restaurantMapper.toResponse(restaurantRepository.save(r));
    }

    public RestaurantResponse update(AuthUser user, Long id, RestaurantRequest request) {
        Restaurant restaurant = find(id);
        assertOwnerOrAdmin(user, restaurant);
        restaurantMapper.update(request, restaurant);
        return restaurantMapper.toResponse(restaurant);
    }

    public RestaurantResponse setOpen(AuthUser user, Long id, boolean open) {
        Restaurant restaurant = find(id);
        if (!restaurant.getOwnerId().equals(user.id())) throw ApiException.forbidden("Not your restaurant");
        if (open && restaurant.getApprovalStatus() != RestaurantApproval.APPROVED)
            throw ApiException.conflict("Restaurant is not approved yet");
        restaurant.setOpen(open);
        return restaurantMapper.toResponse(restaurant);
    }

    public RestaurantResponse review(Long id, boolean approved, String reason) {
        Restaurant restaurant = find(id);
        restaurant.setApprovalStatus(approved ? RestaurantApproval.APPROVED : RestaurantApproval.REJECTED);
        restaurant.setRejectionReason(approved ? null : reason);
        if (!approved) restaurant.setOpen(false);
        return restaurantMapper.toResponse(restaurant);
    }

    @Transactional(readOnly = true)
    public RestaurantResponse get(Long id) {
        return restaurantMapper.toResponse(find(id));
    }

    @Transactional(readOnly = true)
    public List<RestaurantResponse> mine(Long ownerId) {
        return restaurantRepository.findByOwnerIdOrderByIdDesc(ownerId).stream().map(restaurantMapper::toResponse).toList();
    }

    /**
     * Public callers only ever see approved restaurants; admins can filter by any approval state.
     */
    @Transactional(readOnly = true)
    public PageResponse<RestaurantResponse> search(AuthUser caller, String q, String cuisine, Boolean open, RestaurantApproval approval, Pageable pageable) {
        RestaurantApproval effective = admin(caller) ? approval : RestaurantApproval.APPROVED;
        return PageResponse.of(restaurantRepository.findAll(RestaurantSpecs.search(q, cuisine, open, effective), pageable).map(restaurantMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public List<RestaurantResponse> nearby(double lat, double lng, double radiusKm, int limit) {
        double dLat = radiusKm / 111.0, dLng = radiusKm / (111.0 * Math.max(Math.cos(Math.toRadians(lat)), 0.01));
        return restaurantRepository
                .findAll(RestaurantSpecs.inBox(lat - dLat, lat + dLat, lng - dLng, lng + dLng))
                .stream()
                .map(restaurant -> restaurantMapper
                        .toResponse(restaurant)
                        .withDistance(haversineKm(lat, lng, restaurant.getLatitude(), restaurant.getLongitude()))
                )
                .filter(response -> response.distanceKm() <= radiusKm)
                .sorted(Comparator.comparing(RestaurantResponse::distanceKm))
                .limit(limit)
                .toList();
    }

    @Transactional(readOnly = true)
    public RestaurantInfo info(Long id) {
        Restaurant restaurant = find(id);
        return new RestaurantInfo(restaurant.getId(), restaurant.getOwnerId(), restaurant.getName(), restaurant.isOpen(),
                restaurant.getApprovalStatus() == RestaurantApproval.APPROVED);
    }

    @Transactional(readOnly = true)
    public Location location(Long id) {
        Restaurant restaurant = find(id);
        return new Location(restaurant.getId(), restaurant.getName(), restaurant.getAddress(), restaurant.getLatitude(), restaurant.getLongitude());
    }

    static double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1), dLng = Math.toRadians(lng2 - lng1);
        double a = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.pow(Math.sin(dLng / 2), 2);
        return 6371.0 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
