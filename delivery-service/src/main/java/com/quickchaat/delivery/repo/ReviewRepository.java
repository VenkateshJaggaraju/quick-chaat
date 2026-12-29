package com.quickchaat.delivery.repo;

import com.quickchaat.delivery.model.DeliveryReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.List;

public interface ReviewRepository extends JpaRepository<DeliveryReview, Long> {
    Optional<DeliveryReview> findByDeliveryId(Long deliveryId);

    List<DeliveryReview> findByPartnerIdOrderByCreatedAtDesc(Long partnerId);

    List<DeliveryReview> findByRestaurantIdOrderByCreatedAtDesc(Long restaurantId);

    long countByPartnerId(Long partnerId);

    long countByRestaurantId(Long restaurantId);

    @Query("select avg(r.partnerRating) from DeliveryReview r where r.partnerId = :partnerId")
    Double averageForPartner(Long partnerId);

    @Query("select avg(r.restaurantRating) from DeliveryReview r where r.restaurantId = :restaurantId")
    Double averageForRestaurant(Long restaurantId);
}
