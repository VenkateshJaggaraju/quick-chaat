package com.quickchaat.orderservice.model;

import com.quickchaat.orderservice.constants.OrderStatus;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "order_status_history")
@Getter
@Setter
@NoArgsConstructor
public class OrderStatusHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "order_id", nullable = false)
    private UUID orderId;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;
    private String note;
    @Column(nullable = false)
    private Instant at = Instant.now();

    public OrderStatusHistory(UUID orderId, OrderStatus status, String note) {
        this.orderId = orderId;
        this.status = status;
        this.note = note;
    }
}
