package com.quickchaat.menu.client;

import com.quickchaat.common.common.ApiException;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "restaurant-service",
        fallback = RestaurantClient.Fallback.class,
        configuration = RestaurantFeignConfig.class
)
public interface RestaurantClient {
    record RestaurantInfo(Long id, Long ownerId, String name, boolean open, boolean approved) {
    }

    @GetMapping("/internal/restaurants/{id}")
    RestaurantInfo get(@PathVariable Long id);

    @Component
    class Fallback implements RestaurantClient {
        public RestaurantInfo get(Long id) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Restaurant service unavailable");
        }
    }
}
