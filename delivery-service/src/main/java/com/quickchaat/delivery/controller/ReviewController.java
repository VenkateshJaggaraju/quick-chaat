package com.quickchaat.delivery.controller;

import com.quickchaat.delivery.constants.DeliveryStatus;

import com.quickchaat.common.common.ApiException;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.delivery.model.Delivery;
import com.quickchaat.delivery.dto.Dtos.ReviewRequest;
import com.quickchaat.delivery.dto.Dtos.ReviewResponse;
import com.quickchaat.delivery.dto.Dtos.RatingSummary;
import com.quickchaat.delivery.model.DeliveryReview;
import com.quickchaat.delivery.repo.DeliveryRepository;
import com.quickchaat.delivery.repo.PartnerRepository;
import com.quickchaat.delivery.repo.ReviewRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/deliveries")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;
    @Autowired
    private DeliveryRepository deliveryRepository;
    @Autowired
    private PartnerRepository partnerRepository;

    @PostMapping("/order/{orderId}/review")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CUSTOMER')")
    public ReviewResponse create(@AuthenticationPrincipal AuthUser user,
                                 @PathVariable UUID orderId,
                                 @Valid @RequestBody ReviewRequest request) {
        Delivery delivery = ownDelivery(user, orderId);
        if (delivery.getStatus() != DeliveryStatus.DELIVERED)
            throw ApiException.conflict("You can rate only after delivery");
        if (reviewRepository.findByDeliveryId(delivery.getId()).isPresent())
            throw ApiException.conflict("You have already rated this order");

        DeliveryReview review = new DeliveryReview();
        review.setDeliveryId(delivery.getId());
        review.setRestaurantId(delivery.getRestaurantId());
        review.setPartnerId(delivery.getPartnerId());
        review.setCustomerId(user.id());
        review.setPartnerRating(request.partnerRating());
        review.setRestaurantRating(request.restaurantRating());
        review.setComment(request.comment());
        return toResponse(reviewRepository.save(review));
    }

    /** 204 means delivered or in progress, but not rated yet. */
    @GetMapping("/order/{orderId}/review")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ReviewResponse> mine(@AuthenticationPrincipal AuthUser user,
                                               @PathVariable UUID orderId) {
        return reviewRepository.findByDeliveryId(ownDelivery(user, orderId).getId())
                .map(review -> ResponseEntity.ok(toResponse(review)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/reviews/partner/me")
    @PreAuthorize("hasRole('DELIVERY_PARTNER')")
    public RatingSummary partner(@AuthenticationPrincipal AuthUser user) {
        Long id = partnerRepository.findByUserId(user.id())
                .orElseThrow(() -> ApiException.notFound("Not registered as a delivery partner"))
                .getId();
        return new RatingSummary(reviewRepository.averageForPartner(id), reviewRepository.countByPartnerId(id));
    }

    @GetMapping("/reviews/restaurant/{restaurantId}")
    @PreAuthorize("isAuthenticated()")
    public RatingSummary restaurant(@PathVariable Long restaurantId) {
        return new RatingSummary(reviewRepository.averageForRestaurant(restaurantId),
                reviewRepository.countByRestaurantId(restaurantId));
    }

    private Delivery ownDelivery(AuthUser user, UUID orderId) {
        Delivery delivery = deliveryRepository.findByOrderId(orderId)
                .orElseThrow(() -> ApiException.notFound("No delivery for order"));
        if (!delivery.getCustomerId().equals(user.id())) throw ApiException.forbidden("Not your order");
        return delivery;
    }

    private ReviewResponse toResponse(DeliveryReview review) {
        return new ReviewResponse(review.getPartnerRating(), review.getRestaurantRating(), review.getComment());
    }
}
