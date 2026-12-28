package com.quickchaat.orderservice.specification;

import com.quickchaat.orderservice.constants.OrderStatus;
import com.quickchaat.orderservice.model.Order;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

public final class OrderSpecs {
    private OrderSpecs() {}
    public static Specification<Order> filter(Long customerId, Long restaurantId, OrderStatus status) {
        return (root, cq, cb) -> {
            List<Predicate> p = new ArrayList<>();
            if (customerId != null) p.add(cb.equal(root.get("customerId"), customerId));
            if (restaurantId != null) p.add(cb.equal(root.get("restaurantId"), restaurantId));
            if (status != null) p.add(cb.equal(root.get("status"), status));
            return cb.and(p.toArray(Predicate[]::new));
        };
    }
}
