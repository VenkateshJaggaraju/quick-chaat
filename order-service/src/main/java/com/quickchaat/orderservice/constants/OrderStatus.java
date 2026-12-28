package com.quickchaat.orderservice.constants;

import java.util.Set;

public enum OrderStatus {
    PENDING, INVENTORY_RESERVED, PAYMENT_PENDING, CONFIRMED, ACCEPTED, PREPARING,
    READY_FOR_PICKUP, OUT_FOR_DELIVERY, DELIVERED, CANCELLED;

    /** Forward-only state machine; CANCELLED is handled separately via canCancel(). */
    public boolean canMoveTo(OrderStatus next){
        return switch (this){
            case PENDING -> next == INVENTORY_RESERVED;
            case INVENTORY_RESERVED -> next == PAYMENT_PENDING;
            case PAYMENT_PENDING -> next == CONFIRMED;
            case CONFIRMED -> next == ACCEPTED;
            case ACCEPTED -> next == PREPARING;
            case PREPARING -> next == READY_FOR_PICKUP;
            case READY_FOR_PICKUP -> next == OUT_FOR_DELIVERY;
            case OUT_FOR_DELIVERY -> next == DELIVERED;
            default -> false;
        };
    }

    public boolean canCancel(){
        return Set.of(PENDING, INVENTORY_RESERVED, PAYMENT_PENDING, CONFIRMED, ACCEPTED)
                .contains(this);
    }

    /** Money has been captured in these states, so cancelling needs a compensating refund.. */
    public boolean isPaid(){
        return this == CONFIRMED || this == ACCEPTED;
    }
}
