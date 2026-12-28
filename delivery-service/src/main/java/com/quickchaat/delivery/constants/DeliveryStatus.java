package com.quickchaat.delivery.constants;

public enum DeliveryStatus {
    UNASSIGNED, ASSIGNED, ACCEPTED, PICKED_UP, DELIVERED, CANCELLED;

    public boolean active() {
        return this == ASSIGNED || this == ACCEPTED || this == PICKED_UP;
    }
}
