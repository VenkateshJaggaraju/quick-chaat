package com.quickchaat.delivery.mapper;

import com.quickchaat.delivery.model.Delivery;
import com.quickchaat.delivery.model.DeliveryPartner;
import com.quickchaat.delivery.dto.Dtos.*;
import com.quickchaat.common.common.Events.OrderReadyForPickup;
import com.quickchaat.delivery.client.Clients.DeliveryDetails;
import com.quickchaat.delivery.client.Clients.Location;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.BeanMapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface DeliveryMapper {
    PartnerResponse toResponse(DeliveryPartner deliveryPartner);
    DeliveryResponse toResponse(Delivery delivery);

    @Mapping(target = "orderId", source = "event.orderId")
    @Mapping(target = "restaurantId", source = "event.restaurantId")
    @Mapping(target = "customerId", source = "event.customerId")
    @Mapping(target = "pickupAddress", source = "location.address")
    @Mapping(target = "pickupLat", source = "location.latitude")
    @Mapping(target = "pickupLng", source = "location.longitude")
    @Mapping(target = "dropAddress", source = "details.deliveryAddress")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "partnerId", ignore = true)
    @Mapping(target = "declinedPartnerId", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Delivery fromReadyForPickup(OrderReadyForPickup event, Location location, DeliveryDetails details);

    @Mapping(target = "latitude", source = "request.latitude")
    @Mapping(target = "longitude", source = "request.longitude")
    @Mapping(target = "locationUpdatedAt", expression = "java(java.time.Instant.now())")
    void updateLocation(LocationRequest request, @MappingTarget DeliveryPartner deliveryPartner);

    @Mapping(target = "deliveryId", source = "delivery.id")
    @Mapping(target = "orderId", source = "delivery.orderId")
    @Mapping(target = "status", expression = "java(delivery.getStatus().name())")
    @Mapping(target = "partnerLatitude",
            expression = "java(isLive(delivery, deliveryPartner) ? deliveryPartner.getLatitude() : null)"
    )
    @Mapping(target = "partnerLongitude",
            expression = "java(isLive(delivery, deliveryPartner) ? deliveryPartner.getLongitude() : null)"
    )
    @Mapping(target = "locationUpdatedAt",
            expression = "java(isLive(delivery, deliveryPartner) ? deliveryPartner.getLocationUpdatedAt() : null)"
    )
    @Mapping(target = "pickupLatitude", source = "delivery.pickupLat")
    @Mapping(target = "pickupLongitude", source = "delivery.pickupLng")
    TrackingResponse toTrackingResponse(Delivery delivery, DeliveryPartner deliveryPartner);

    default boolean isLive(Delivery delivery, DeliveryPartner deliveryPartner) {
        return deliveryPartner != null && delivery.getStatus().active();
    }

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void update(PartnerRequest request, @MappingTarget DeliveryPartner deliveryPartner);
}
