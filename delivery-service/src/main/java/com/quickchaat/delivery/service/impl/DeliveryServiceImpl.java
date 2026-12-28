package com.quickchaat.delivery.service.impl;

import com.quickchaat.delivery.constants.DeliveryStatus;

import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.*;
import com.quickchaat.common.common.Events.*;
import com.quickchaat.delivery.client.Clients.*;
import com.quickchaat.delivery.dto.Dtos.*;
import com.quickchaat.delivery.mapper.DeliveryMapper;
import com.quickchaat.delivery.model.Delivery;
import com.quickchaat.delivery.model.DeliveryPartner;
import com.quickchaat.delivery.repo.DeliveryRepository;
import com.quickchaat.delivery.repo.PartnerRepository;
import com.quickchaat.delivery.service.DeliveryService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@Transactional
public class DeliveryServiceImpl implements DeliveryService {
    @Autowired
    private PartnerRepository partnerRepository;
    @Autowired
    private DeliveryRepository deliveryRepository;
    @Autowired
    private DeliveryMapper deliveryMapper;
    @Autowired
    private EventPublisher eventPublisher;
    @Autowired
    private RestaurantClient restaurantClient;
    @Autowired
    private OrderClient orderClient;
    @PersistenceContext
    private EntityManager entityManager;

    // ---------- partner profile ----------
    public PartnerResponse register(AuthUser user, PartnerRequest request) {
        if (partnerRepository.findByUserId(user.id()).isPresent())
            throw ApiException.conflict("Already registered as a delivery partner");
        DeliveryPartner deliveryPartner = new DeliveryPartner();
        deliveryPartner.setUserId(user.id());
        deliveryMapper.update(request, deliveryPartner);
        return deliveryMapper.toResponse(partnerRepository.save(deliveryPartner));
    }

    @Transactional(readOnly = true)
    public PartnerResponse me(AuthUser user) {
        return deliveryMapper.toResponse(partner(user));
    }

    public PartnerResponse updateMe(AuthUser user, PartnerRequest request) {
        DeliveryPartner deliveryPartner = partner(user);
        deliveryMapper.update(request, deliveryPartner);
        return deliveryMapper.toResponse(deliveryPartner);
    }

    public PartnerResponse setAvailable(AuthUser user, boolean available) {
        DeliveryPartner deliveryPartner = partner(user);
        deliveryPartner.setAvailable(available);
        if (available) assignPending();
        return deliveryMapper.toResponse(deliveryPartner);
    }

    public PartnerResponse setLocation(AuthUser user, LocationRequest request) {
        DeliveryPartner deliveryPartner = partner(user);
        deliveryMapper.updateLocation(request, deliveryPartner);
        return deliveryMapper.toResponse(deliveryPartner);
    }

    @Transactional(readOnly = true)
    public List<DeliveryResponse> myDeliveries(AuthUser user) {
        return deliveryRepository
                .findByPartnerIdOrderByIdDesc(partner(user).getId())
                .stream()
                .map(deliveryMapper::toResponse)
                .toList();
    }

    // ---------- saga: OrderReadyForPickup -> create + assign ----------
    public void onReadyForPickup(OrderReadyForPickup event) {
        if (deliveryRepository.findByOrderId(event.orderId()).isPresent()) return; // idempotent
        Location loc = restaurantClient.location(event.restaurantId());
        DeliveryDetails deliveryDetails = orderClient.details(event.orderId());
        Delivery delivery = deliveryMapper.fromReadyForPickup(event, loc, deliveryDetails);
        delivery = deliveryRepository.save(delivery);
        tryAssign(delivery);
    }

    /**
     * Order cancelled before delivery finished: free the courier.
     */
    public void onOrderCancelled(OrderCancelled event) {
        deliveryRepository.findByOrderId(event.orderId()).ifPresent(delivery -> {
            if (delivery.getStatus() != DeliveryStatus.DELIVERED) {
                delivery.setStatus(DeliveryStatus.CANCELLED);
                touch(delivery);
            }
        });
    }

    public void assignInternal(UUID orderId) {
        tryAssign(deliveryRepository
                .findByOrderId(orderId)
                .orElseThrow(() -> ApiException.notFound("Delivery not found"))
        );
    }

    /**
     * Retries deliveries that found no free courier when they were created.
     */
    @Scheduled(fixedDelay = 10_000)
    public void assignPending() {
        deliveryRepository.findByStatusOrderByIdAsc(DeliveryStatus.UNASSIGNED).forEach(this::tryAssign);
    }

    /**
     * Nearest free courier to the restaurant; couriers without a known location rank last.
     */
    private void tryAssign(Delivery delivery) {

        // One assignment at a time (held until commit), then re-read the latest status.
        partnerRepository.lockAssignment();
        entityManager.refresh(delivery);
        if (delivery.getStatus() != DeliveryStatus.UNASSIGNED) return;

        List<DeliveryPartner> free = new ArrayList<>(partnerRepository.findFree(delivery.getDeclinedPartnerId()));

        if (free.isEmpty()) return;

        free.sort(Comparator.comparingDouble(deliveryPartner -> distance(deliveryPartner, delivery)));

        DeliveryPartner p = free.get(0);
        delivery.setPartnerId(p.getId());
        delivery.setStatus(DeliveryStatus.ASSIGNED);
        touch(delivery);
        eventPublisher.publish(Topology.DELIVERY_ASSIGNED, new Events.DeliveryAssigned(delivery.getOrderId(), delivery.getCustomerId(), delivery.getId(), p.getId()));
    }

    public double distance(DeliveryPartner deliveryPartner, Delivery delivery) {
        if (deliveryPartner.getLatitude() == null
                || delivery.getPickupLat() == null
                || delivery.getPickupLng() == null) {
            return Double.MAX_VALUE;
        }
        double dx = deliveryPartner.getLatitude() - delivery.getPickupLat(), dy = deliveryPartner.getLongitude() - delivery.getPickupLng();
        return dx * dx + dy * dy; // good enough for ranking at city scale
    }

    // ---------- partner actions ----------
    public DeliveryResponse accept(AuthUser user, Long id) {
        Delivery delivery = mine(user, id);
        expect(delivery, DeliveryStatus.ASSIGNED);
        delivery.setStatus(DeliveryStatus.ACCEPTED);
        touch(delivery);
        return deliveryMapper.toResponse(delivery);
    }

    public DeliveryResponse pickup(AuthUser user, Long id) {
        Delivery delivery = mine(user, id);
        expect(delivery, DeliveryStatus.ACCEPTED);
        delivery.setStatus(DeliveryStatus.PICKED_UP);
        touch(delivery);

        eventPublisher.publish(Topology.ORDER_PICKED_UP,
                new Events.OrderPickedUp(delivery.getOrderId(), delivery.getCustomerId())
        );

        return deliveryMapper.toResponse(delivery);
    }

    public DeliveryResponse complete(AuthUser user, Long id) {
        Delivery delivery = mine(user, id);
        expect(delivery, DeliveryStatus.PICKED_UP);
        delivery.setStatus(DeliveryStatus.DELIVERED);
        touch(delivery);

        eventPublisher.publish(Topology.ORDER_DELIVERED,
                new Events.OrderDelivered(delivery.getOrderId(), delivery.getCustomerId())
        );

        return deliveryMapper.toResponse(delivery);
    }

    /**
     * Partner declines/abandons before pickup: back to the pool for someone else.
     */
    public DeliveryResponse cancel(AuthUser user, Long id) {
        Delivery delivery = mine(user, id);
        if (delivery.getStatus() != DeliveryStatus.ASSIGNED && delivery.getStatus() != DeliveryStatus.ACCEPTED)
            throw ApiException.conflict("Cannot cancel after pickup");
        delivery.setDeclinedPartnerId(delivery.getPartnerId());
        delivery.setPartnerId(null);
        delivery.setStatus(DeliveryStatus.UNASSIGNED);
        touch(delivery);
        return deliveryMapper.toResponse(delivery);
    }

    // ---------- queries ----------
    @Transactional(readOnly = true)
    public DeliveryResponse get(AuthUser user, Long id) {
        Delivery delivery = find(id);
        checkRead(user, delivery);
        return deliveryMapper.toResponse(delivery);
    }

    @Transactional(readOnly = true)
    public DeliveryResponse byOrder(AuthUser user, UUID orderId) {
        Delivery delivery = deliveryRepository.findByOrderId(orderId).orElseThrow(() -> ApiException.notFound("No delivery for order"));
        checkRead(user, delivery);
        return deliveryMapper.toResponse(delivery);
    }

    @Transactional(readOnly = true)
    public TrackingResponse tracking(AuthUser user, Long id) {
        Delivery delivery = find(id);
        checkRead(user, delivery);
        DeliveryPartner p = delivery.getPartnerId() == null ? null : partnerRepository.findById(delivery.getPartnerId()).orElse(null);
        return deliveryMapper.toTrackingResponse(delivery, p);
    }

    // ---------- helpers ----------
    private DeliveryPartner partner(AuthUser user) {
        return partnerRepository.findByUserId(user.id()).orElseThrow(() -> ApiException.notFound("Not registered as a delivery partner"));
    }

    private Delivery find(Long id) {
        return deliveryRepository.findById(id).orElseThrow(() -> ApiException.notFound("Delivery not found"));
    }

    private Delivery mine(AuthUser user, Long id) {
        Delivery delivery = find(id);
        if (!partner(user).getId().equals(delivery.getPartnerId())) throw ApiException.forbidden("Not your delivery");
        return delivery;
    }

    private void expect(Delivery delivery, DeliveryStatus s) {
        if (delivery.getStatus() != s) throw ApiException.conflict("Delivery is " + delivery.getStatus() + ", expected " + s);
    }

    private void touch(Delivery delivery) {
        delivery.setUpdatedAt(Instant.now());
    }

    private void checkRead(AuthUser user, Delivery delivery) {
        if ("ADMIN".equals(user.role())) return;
        if ("CUSTOMER".equals(user.role()) && delivery.getCustomerId().equals(user.id())) return;
        if ("DELIVERY_PARTNER".equals(user.role()) && partnerRepository
                .findByUserId(user.id())
                .map(deliveryPartner -> deliveryPartner.getId().equals(delivery.getPartnerId()))
                .orElse(false)
        ){
            return;
        }
        if ("RESTAURANT_OWNER".equals(user.role())
                && user.id().equals(restaurantClient.info(delivery.getRestaurantId()).ownerId()))
            return;
        throw ApiException.forbidden("Not allowed");
    }
}

