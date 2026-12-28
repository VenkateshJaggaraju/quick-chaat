package com.quickchaat.restaurant.specification;

import com.quickchaat.restaurant.model.Restaurant;
import com.quickchaat.restaurant.constants.RestaurantApproval;
import jakarta.persistence.criteria.Predicate;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

public final class RestaurantSpecs {
    private RestaurantSpecs() {
    }

    public static Specification<Restaurant> search(String q, String cuisine, Boolean open, RestaurantApproval approval) {
        return (root, cq, cb) -> {
            List<Predicate> p = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String like = "%" + q.toLowerCase() + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("name")), like), cb.like(cb.lower(root.get("cuisine")), like)));
            }
            if (cuisine != null && !cuisine.isBlank())
                p.add(cb.equal(cb.lower(root.get("cuisine")), cuisine.toLowerCase()));
            if (open != null) p.add(cb.equal(root.get("open"), open));
            if (approval != null) p.add(cb.equal(root.get("approvalStatus"), approval));
            return cb.and(p.toArray(Predicate[]::new));
        };
    }

    /**
     * Cheap bounding-box prefilter; exact distance is computed in memory.
     */
    public static Specification<Restaurant> inBox(double minLat, double maxLat, double minLng, double maxLng) {
        return (root, cq, cb) -> cb.and(cb.between(root.get("latitude"), minLat, maxLat), cb.between(root.get("longitude"), minLng, maxLng),
                cb.equal(root.get("approvalStatus"), RestaurantApproval.APPROVED));
    }
}
