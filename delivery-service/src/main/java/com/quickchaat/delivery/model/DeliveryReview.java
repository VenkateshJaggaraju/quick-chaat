package com.quickchaat.delivery.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "delivery_reviews")
@Getter
@Setter
@NoArgsConstructor
public class DeliveryReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "delivery_id", nullable = false, unique = true)
    private Long deliveryId;
    @Column(name = "restaurant_id", nullable = false)
    private Long restaurantId;
    @Column(name = "partner_id", nullable = false)
    private Long partnerId;
    @Column(name = "customer_id", nullable = false)
    private Long customerId;
    @Column(name = "partner_rating", nullable = false)
    private Integer partnerRating;
    @Column(name = "restaurant_rating", nullable = false)
    private Integer restaurantRating;
    private String comment;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
