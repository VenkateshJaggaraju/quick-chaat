package com.quickchaat.inventory.service.impl;

import com.quickchaat.inventory.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.*;
import com.quickchaat.common.common.Events.*;
import com.quickchaat.inventory.model.*;
import com.quickchaat.inventory.constants.ReservationStatus;
import com.quickchaat.inventory.dto.Dtos.*;
import com.quickchaat.inventory.mapper.InventoryMapper;
import com.quickchaat.inventory.repo.*;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class InventoryServiceImpl implements InventoryService {
    @Autowired
    private InventoryRepository inventoryRepository;
    @Autowired
    private ReservationRepository reservationRepository;
    @Autowired
    private InventoryMapper inventoryMapper;
    @Autowired
    private EventPublisher eventPublisher;

    // ---- admin / owner CRUD ----
    public InventoryResponse create(CreateInventoryRequest request) {
        if (inventoryRepository.existsById(request.menuItemId())) throw ApiException.conflict("Inventory already exists for item");
        InventoryItem item = new InventoryItem();
        item.setMenuItemId(request.menuItemId());
        item.setRestaurantId(request.restaurantId());
        item.setQuantity(request.quantity());
        if (request.lowStockThreshold() != null) item.setLowStockThreshold(request.lowStockThreshold());
        return inventoryMapper.toResponse(inventoryRepository.save(item));
    }

    @Transactional(readOnly = true)
    public InventoryResponse get(Long id) {
        return inventoryMapper.toResponse(find(id));
    }

    public InventoryResponse update(Long id, UpdateInventoryRequest request) {
        InventoryItem item = find(id);
        if (request.quantity() < item.getReserved()) throw ApiException.conflict("Quantity below currently reserved stock");
        item.setQuantity(request.quantity());
        if (request.lowStockThreshold() != null) item.setLowStockThreshold(request.lowStockThreshold());
        return inventoryMapper.toResponse(item);
    }

    public InventoryResponse adjust(Long id, int delta) {
        InventoryItem item = find(id);
        if (item.getQuantity() + delta < item.getReserved())
            throw ApiException.conflict("Adjustment would drop stock below reserved quantity");
        item.setQuantity(item.getQuantity() + delta);
        return inventoryMapper.toResponse(item);
    }

    @Transactional(readOnly = true)
    public PageResponse<InventoryResponse> byRestaurant(Long restaurantId, Pageable pageable) {
        Specification<InventoryItem> specification = (root, query, criteriaBuilder) -> criteriaBuilder.equal(root.get("restaurantId"), restaurantId);
        return PageResponse.of(inventoryRepository.findAll(specification, pageable).map(inventoryMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> lowStock() {
        return inventoryRepository.findLowStock().stream().map(inventoryMapper::toResponse).toList();
    }

    // ---- reservation (all-or-nothing, row-locked in id order to avoid deadlocks) ----

    /**
     * Items with no inventory row are untracked (unlimited). Returns reservation id, or throws ApiException on shortage.
     */
    public UUID reserve(UUID orderId, List<ReserveLine> lines) {
        Optional<Reservation> existing = reservationRepository.findByOrderId(orderId);
        if (existing.isPresent()) return existing.get().getId(); // idempotent on redelivery

        Map<Long, Integer> wanted = lines.stream().collect(Collectors.toMap(ReserveLine::menuItemId, ReserveLine::quantity, Integer::sum));
        Map<Long, InventoryItem> stock = inventoryRepository.lockAll(wanted.keySet()).stream().collect(Collectors.toMap(InventoryItem::getMenuItemId, Function.identity()));
        for (var entry : wanted.entrySet()) {
            InventoryItem stockItem = stock.get(entry.getKey());
            if (stockItem != null && stockItem.available() < entry.getValue())
                throw ApiException.conflict("Insufficient stock for item " + entry.getKey());
        }
        Reservation reservation = new Reservation();
        reservation.setOrderId(orderId);
        for (var entry : wanted.entrySet()) {
            InventoryItem stockItem = stock.get(entry.getKey());
            if (stockItem != null) stockItem.setReserved(stockItem.getReserved() + entry.getValue());
            Reservation.Line line = new Reservation.Line();
            line.setReservation(reservation);
            line.setMenuItemId(entry.getKey());
            line.setQuantity(entry.getValue());
            reservation.getLines().add(line);
        }
        return reservationRepository.save(reservation).getId();
    }

    /**
     * Payment captured: turn reserved stock into a permanent decrement.
     */
    public void confirmForOrder(UUID orderId) {
        reservationRepository.findByOrderId(orderId).ifPresent(this::confirm);
    }

    public void confirm(UUID reservationId) {
        confirm(reservationRepository.findById(reservationId).orElseThrow(() -> ApiException.notFound("Reservation not found")));
    }

    private void confirm(Reservation reservation) {
        if (reservation.getStatus() != ReservationStatus.RESERVED) return;
        for (var lockLine : lockLines(reservation)) {
            lockLine.stock().setReserved(lockLine.stock().getReserved() - lockLine.qty());
            lockLine.stock().setQuantity(lockLine.stock().getQuantity() - lockLine.qty());
        }
        reservation.setStatus(ReservationStatus.CONFIRMED);
    }

    /**
     * Order cancelled / payment failed: give reserved stock back. Safe to call repeatedly.
     */
    public void releaseForOrder(UUID orderId) {
        reservationRepository.findByOrderId(orderId).ifPresent(this::release);
    }

    public void release(UUID reservationId) {
        release(reservationRepository.findById(reservationId).orElseThrow(() -> ApiException.notFound("Reservation not found")));
    }

    private void release(Reservation reservation) {
        if (reservation.getStatus() == ReservationStatus.RELEASED) return;
        if (reservation.getStatus() == ReservationStatus.RESERVED) {
            for (var lockLine : lockLines(reservation)){
                lockLine.stock().setReserved(lockLine.stock().getReserved() - lockLine.qty());
            }
        }
        else for (var lockLine : lockLines(reservation))
            lockLine.stock().setQuantity(lockLine.stock().getQuantity() + lockLine.qty()); // already confirmed: restore stock
        reservation.setStatus(ReservationStatus.RELEASED);
    }

    public void handleOrderCreated(OrderCreated event) {
        try {
            UUID id = reserve(event.orderId(), event.items().stream().map(item -> new ReserveLine(item.menuItemId(), item.quantity())).toList());
            eventPublisher.publish(Topology.INVENTORY_RESERVED, new Events.InventoryReserved(event.orderId(), id));
        } catch (ApiException exception) {
            eventPublisher.publish(Topology.INVENTORY_FAILED, new Events.InventoryReservationFailed(event.orderId(), exception.getMessage()));
        }
    }

    private record Locked(InventoryItem stock, int qty) {
    }

    private List<Locked> lockLines(Reservation reservation) {
        Map<Long, InventoryItem> stock = inventoryRepository.lockAll(reservation.getLines().stream().map(Reservation.Line::getMenuItemId).toList())
                .stream().collect(Collectors.toMap(InventoryItem::getMenuItemId, Function.identity()));
        List<Locked> out = new ArrayList<>();
        for (var line : reservation.getLines()) {
            if (stock.containsKey(line.getMenuItemId())) {
                out.add(new Locked(stock.get(line.getMenuItemId()), line.getQuantity()));
            }
        }
        return out;
    }

    private InventoryItem find(Long id) {
        return inventoryRepository.findById(id).orElseThrow(() -> ApiException.notFound("Inventory not found"));
    }
}
