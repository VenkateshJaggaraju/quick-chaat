package com.quickchaat.delivery.client;

import com.quickchaat.common.common.ApiException;
import com.quickchaat.delivery.dto.Dtos.Location;
import com.quickchaat.delivery.dto.Dtos.RestaurantInfo;
import com.quickchaat.delivery.dto.Dtos.DeliveryDetails;
import com.quickchaat.delivery.dto.Dtos.CustomerInfo;

import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

public final class Clients {
    private Clients() {
    }

    @FeignClient(name = "restaurant-service", fallback = RestaurantFallback.class)
    public interface RestaurantClient {
        @GetMapping("/internal/restaurants/{id}/location")
        Location location(@PathVariable Long id);

        @GetMapping("/internal/restaurants/{id}")
        RestaurantInfo info(@PathVariable Long id);
    }

    @FeignClient(name = "order-service", fallback = OrderFallback.class)
    public interface OrderClient {
        @GetMapping("/internal/orders/{id}/delivery-details")
        DeliveryDetails details(@PathVariable UUID id);
    }

    @FeignClient(name = "user-service", fallback = UserFallback.class)
    public interface UserClient {
        @GetMapping("/internal/users/{id}")
        CustomerInfo get(@PathVariable Long id);
    }

    @Component
    static class UserFallback implements UserClient {
        public CustomerInfo get(Long id) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "User service unavailable");
        }
    }

    @Component
    static class RestaurantFallback implements RestaurantClient {
        public Location location(Long id) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Restaurant service unavailable");
        }

        public RestaurantInfo info(Long id) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Restaurant service unavailable");
        }
    }

    @Component
    static class OrderFallback implements OrderClient {
        public DeliveryDetails details(UUID id) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Order service unavailable");
        }
    }
}
