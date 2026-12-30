package com.quickchaat.orderservice.service.impl;

import com.quickchaat.common.common.ApiException;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.EventPublisher;
import com.quickchaat.common.common.Events;
import com.quickchaat.common.common.PageResponse;
import com.quickchaat.common.common.Topology;
import com.quickchaat.orderservice.client.Clients.MenuClient;
import com.quickchaat.orderservice.client.Clients.PaymentClient;
import com.quickchaat.orderservice.client.Clients.RestaurantClient;
import com.quickchaat.orderservice.constants.OrderStatus;
import com.quickchaat.orderservice.dto.Dtos.*;
import com.quickchaat.orderservice.mapper.OrderMapper;
import com.quickchaat.orderservice.model.Order;
import com.quickchaat.orderservice.model.OrderItem;
import com.quickchaat.orderservice.model.OrderStatusHistory;
import com.quickchaat.orderservice.repo.HistoryRepository;
import com.quickchaat.orderservice.repo.OrderRepository;
import com.quickchaat.orderservice.specification.OrderSpecs;
import com.quickchaat.orderservice.service.CartService;
import com.quickchaat.orderservice.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Slf4j
public class OrderServiceImpl implements OrderService {
    @Autowired
    private OrderRepository orderRepository;
    @Autowired
    private HistoryRepository historyRepository;
    @Autowired
    private OrderMapper orderMapper;
    @Autowired
    private CartService cartService;
    @Autowired
    private EventPublisher eventPublisher;
    @Autowired
    private PaymentClient paymentClient;
    @Autowired
    private RestaurantClient restaurantClient;
    @Autowired
    private MenuClient menuClient;

    @Value("${quickchaat.order.skip-remote-validation:false}")
    private boolean skipValidation;

    @Override
    @Transactional
    public OrderResponse place(Long customerId, PlaceOrderRequest request) {
        CartResponse cart = cartService.get(customerId);
        if (cart.items().isEmpty()) throw ApiException.badRequest("Cart is empty");

        List<Events.Item> items = validatedLines(cart);
        BigDecimal total = items.stream()
                .map(line -> line.unitPrice().multiply(BigDecimal.valueOf(line.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order();
        order.setCustomerId(customerId);
        order.setRestaurantId(cart.restaurantId());
        order.setDeliveryAddress(request.deliveryAddress());
        order.setTotal(total);
        for (Events.Item line : items) {
            OrderItem item = new OrderItem();
            item.setMenuItemId(line.menuItemId());
            item.setName(line.name());
            item.setUnitPrice(line.unitPrice());
            item.setQuantity(line.quantity());
            order.addItem(item);
        }

        order = orderRepository.save(order);
        historyRepository.save(new OrderStatusHistory(order.getId(), OrderStatus.PENDING, "Order placed"));
        eventPublisher.publish(Topology.ORDER_CREATED,
                new Events.OrderCreated(order.getId(), customerId, order.getRestaurantId(), items, total));
        cartService.clear(customerId);
        return orderMapper.toResponse(order);
    }

    private List<Events.Item> validatedLines(CartResponse cart) {
        if (skipValidation) {
            return cart.items().stream()
                    .map(item -> new Events.Item(item.menuItemId(), item.name(), item.unitPrice(), item.quantity()))
                    .toList();
        }

        var restaurant = restaurantClient.get(cart.restaurantId());
        if (!restaurant.open() || !restaurant.approved())
            throw ApiException.conflict("Restaurant is not accepting orders");

        Map<Long, ValidatedItem> validated = menuClient.validate(
                    new ValidateRequest(
                            cart.restaurantId(), cart.items().stream().map(CartItem::menuItemId).toList()
                    )
                )
                .stream()
                .collect(Collectors.toMap(ValidatedItem::menuItemId, Function.identity()));

        List<Events.Item> lines = new ArrayList<>(cart.items().size());
        for (CartItem item : cart.items()) {
            ValidatedItem current = validated.get(item.menuItemId());
            if (current == null || !current.available())
                throw ApiException.conflict(item.name() + " is no longer available");
            lines.add(new Events.Item(item.menuItemId(), current.name(), current.price(), item.quantity()));
        }
        return lines;
    }

    @Override
    @Transactional
    public OrderResponse cancel(AuthUser user, UUID id, String reason) {
        Order order = find(id);
        if (!order.getCustomerId().equals(user.id()) && !"ADMIN".equals(user.role()))
            throw ApiException.forbidden("Not your order");
        if (!order.getStatus().canCancel())
            throw ApiException.conflict("Order can no longer be cancelled (" + order.getStatus() + ")");

        String cancelReason = reason == null || reason.isBlank() ? "Cancelled by customer" : reason;
        cancelInternal(order, cancelReason, order.getStatus().isPaid());
        return orderMapper.toResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse updateStatus(AuthUser user, UUID id, StatusUpdateRequest request) {
        Order order = find(id);
        checkOwner(user, order.getRestaurantId());
        Set<OrderStatus> allowed = EnumSet.of(OrderStatus.ACCEPTED, OrderStatus.PREPARING,
                OrderStatus.READY_FOR_PICKUP, OrderStatus.CANCELLED);
        if (!allowed.contains(request.status()))
            throw ApiException.badRequest("Restaurants can only set ACCEPTED, PREPARING, READY_FOR_PICKUP or CANCELLED");

        if (request.status() == OrderStatus.CANCELLED) {
            if (!order.getStatus().canCancel())
                throw ApiException.conflict("Cannot reject order in status " + order.getStatus());
            String reason = request.note() == null ? "Rejected by restaurant" : request.note();
            cancelInternal(order, reason, order.getStatus().isPaid());
        } else {
            if (!order.getStatus().canMoveTo(request.status()))
                throw ApiException.conflict(order.getStatus() + " -> " + request.status() + " is not allowed");
            move(order, request.status(), request.note());
        }
        return orderMapper.toResponse(order);
    }

    @Override
    @Transactional
    public void onInventoryReserved(Events.InventoryReserved event) {
        Order order = find(event.orderId());
        if (order.getStatus() != OrderStatus.PENDING) {
            eventPublisher.publish(Topology.ORDER_CANCELLED,
                    new Events.OrderCancelled(order.getId(), order.getCustomerId(), "Order no longer active", false));
            return;
        }

        order.setReservationId(event.reservationId());
        move(order, OrderStatus.INVENTORY_RESERVED, "Stock reserved");
        try {
            PaymentResponse payment = paymentClient.initiate(new InitiatePaymentRequest(
                    order.getId(), order.getCustomerId(), order.getTotal()));
            order.setPaymentId(payment.paymentId());
            move(order, OrderStatus.PAYMENT_PENDING, "Awaiting payment");
        } catch (Exception exception) {
            log.warn("Payment initiation failed for {}: {}", order.getId(), exception.getMessage());
            cancelInternal(order, "Payment could not be started", false);
        }
    }

    @Override
    @Transactional
    public void onInventoryFailed(Events.InventoryReservationFailed event) {
        Order order = find(event.orderId());
        if (order.getStatus() == OrderStatus.PENDING)
            cancelInternal(order, "Out of stock: " + event.reason(), false);
    }

    @Override
    @Transactional
    public void onPaymentSuccessful(Events.PaymentSuccessful event) {
        Order order = find(event.orderId());
        if (order.getStatus() == OrderStatus.PAYMENT_PENDING) {
            move(order, OrderStatus.CONFIRMED, "Payment received");
            eventPublisher.publish(Topology.ORDER_CONFIRMED,
                    new Events.OrderConfirmed(order.getId(), order.getCustomerId(), order.getRestaurantId()));
        } else if (order.getStatus() == OrderStatus.CANCELLED) {
            eventPublisher.publish(Topology.ORDER_CANCELLED,
                    new Events.OrderCancelled(order.getId(), order.getCustomerId(), "Cancelled during payment", true));
        }
    }

    @Override
    @Transactional
    public void onPaymentFailed(Events.PaymentFailed event) {
        Order order = find(event.orderId());
        if (order.getStatus().canCancel() && !order.getStatus().isPaid())
            cancelInternal(order, "Payment failed: " + event.reason(), false);
    }

    @Override
    @Transactional
    public void onDeliveryAssigned(Events.DeliveryAssigned event) {
        Order order = find(event.orderId());
        historyRepository.save(new OrderStatusHistory(order.getId(), order.getStatus(), "Delivery partner assigned"));
    }

    @Override
    @Transactional
    public void onPickedUp(Events.OrderPickedUp event) {
        Order order = find(event.orderId());
        if (order.getStatus().canMoveTo(OrderStatus.OUT_FOR_DELIVERY))
            move(order, OrderStatus.OUT_FOR_DELIVERY, "Picked up by delivery partner");
    }

    @Override
    @Transactional
    public void onDelivered(Events.OrderDelivered event) {
        Order order = find(event.orderId());
        if (order.getStatus().canMoveTo(OrderStatus.DELIVERED))
            move(order, OrderStatus.DELIVERED, "Delivered");
    }

    @Override
    @Transactional(readOnly = true)
    public DeliveryDetails deliveryDetails(UUID id) {
        Order order = find(id);
        List<OrderItemResponse> items = order.getItems().stream()
                .map(item -> new OrderItemResponse(item.getMenuItemId(), item.getName(),
                        item.getUnitPrice(), item.getQuantity()))
                .toList();
        return new DeliveryDetails(order.getId(), order.getCustomerId(), order.getRestaurantId(),
                order.getDeliveryAddress(), items);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse get(AuthUser user, UUID id) {
        Order order = find(id);
        checkRead(user, order);
        return orderMapper.toResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public StatusResponse status(AuthUser user, UUID id) {
        Order order = find(id);
        checkRead(user, order);
        return new StatusResponse(order.getId(), order.getStatus());
    }

    @Override
    @Transactional(readOnly = true)
    public TrackingResponse tracking(AuthUser user, UUID id) {
        Order order = find(id);
        checkRead(user, order);
        List<TrackingEvent> timeline = historyRepository.findByOrderIdOrderByAtAsc(id).stream()
                .map(item -> new TrackingEvent(item.getStatus(), item.getNote(), item.getAt()))
                .toList();
        return new TrackingResponse(order.getId(), order.getStatus(), timeline);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> mine(Long customerId, OrderStatus status, Pageable pageable) {
        return PageResponse.of(orderRepository.findAll(OrderSpecs.filter(customerId, null, status), pageable)
                .map(orderMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> forRestaurant(AuthUser user, Long restaurantId,
                                                     OrderStatus status, Pageable pageable) {
        checkOwner(user, restaurantId);
        return PageResponse.of(orderRepository.findAll(OrderSpecs.filter(null, restaurantId, status), pageable)
                .map(orderMapper::toResponse));
    }

    private Order find(UUID id) {
        return orderRepository.findById(id).orElseThrow(() -> ApiException.notFound("Order not found"));
    }

    private void checkRead(AuthUser user, Order order) {
        if ("CUSTOMER".equals(user.role()) && !order.getCustomerId().equals(user.id()))
            throw ApiException.forbidden("Not your order");
    }

    private void checkOwner(AuthUser user, Long restaurantId) {
        if ("RESTAURANT_OWNER".equals(user.role())
                && !user.id().equals(restaurantClient.get(restaurantId).ownerId()))
            throw ApiException.forbidden("Not your restaurant");
    }

    private void move(Order order, OrderStatus next, String note) {
        order.setStatus(next);
        order.setUpdatedAt(Instant.now());
        historyRepository.save(new OrderStatusHistory(order.getId(), next, note));

        if (next == OrderStatus.ACCEPTED || next == OrderStatus.PREPARING || next == OrderStatus.READY_FOR_PICKUP) {
            eventPublisher.publish(Topology.ORDER_STATUS_CHANGED,
                    new Events.OrderStatusChanged(order.getId(), order.getCustomerId(), order.getRestaurantId(),
                            next.name(), note));
        }
        if (next == OrderStatus.READY_FOR_PICKUP) {
            eventPublisher.publish(Topology.ORDER_READY,
                    new Events.OrderReadyForPickup(order.getId(), order.getCustomerId(), order.getRestaurantId()));
        }
    }

    private void cancelInternal(Order order, String reason, boolean refund) {
        order.setCancelReason(reason);
        move(order, OrderStatus.CANCELLED, reason);
        eventPublisher.publish(Topology.ORDER_CANCELLED,
                new Events.OrderCancelled(order.getId(), order.getCustomerId(), reason, refund));
    }
}
