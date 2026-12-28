package com.quickchaat.restaurant.model;

import com.quickchaat.restaurant.constants.RestaurantApproval;

import jakarta.persistence.*;

import java.time.Instant;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "restaurants")
@Getter
@Setter
@NoArgsConstructor
public class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "owner_id", nullable = false)
    private Long ownerId;
    @Column(nullable = false)
    private String name;
    private String cuisine;
    private String address;
    private Double latitude;
    private Double longitude;
    @Column(name = "image_url")
    private String imageUrl;
    private boolean open;
    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", nullable = false)
    private RestaurantApproval approvalStatus = RestaurantApproval.PENDING;
    @Column(name = "rejection_reason")
    private String rejectionReason;
    @Column(name = "created_at")
    private Instant createdAt = Instant.now();
}
