package com.quickchaat.orderservice.client;

import com.quickchaat.common.common.ApiException;
import com.quickchaat.orderservice.dto.Dtos.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.math.BigDecimal;
import java.util.List;

/**
 * Synchronous calls only where an immediate answer is required. Everything else goes through RabbitMQ.
 */
public final class Clients {

    private static final Logger log = LoggerFactory.getLogger(Clients.class);

    private Clients(){
    }

    public record RestaurantInfo(Long id,
                                 Long ownerId,
                                 String name,
                                 boolean open,
                                 boolean approved){
    }

    public record ValidateRequest(Long restaurantId,
                                  List<Long> menuItemIds){
    }

    public record ValidatedItem(Long menuItemId,
                                String name,
                                BigDecimal price,
                                boolean available){
    }

    @FeignClient(name = "restaurant-service", fallbackFactory = RestaurantFallbackFactory.class)
    public interface RestaurantClient {
        @GetMapping("/internal/restaurants/{id}")
        RestaurantInfo get(@PathVariable Long id);
    }

    @FeignClient(name = "menu-service", fallback = MenuFallback.class)
    public interface MenuClient {
        @PostMapping("/internal/menu-items/validate")
        List<ValidatedItem> validate(@RequestBody ValidateRequest request);
    }

    @FeignClient(name = "payment-service", fallback = PaymentFallback.class)
    public interface PaymentClient {
        @PostMapping("/internal/payments/initiate")
        PaymentResponse initiate(@RequestBody InitiatePaymentRequest request);
    }

    @Component
    static class RestaurantFallbackFactory implements FallbackFactory<RestaurantClient> {

        @Override
        public RestaurantClient create(Throwable cause) {
            return id -> {
                log.error("Restaurant Feign call failed for restaurantId={}", id, cause);
                throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Restaurant service unavailable");
            };
        }
    }

    @Component
    static class MenuFallback implements MenuClient {

        @Override
        public List<ValidatedItem> validate(ValidateRequest request) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Menu service unavailable");
        }
    }

    @Component
    static class PaymentFallback implements PaymentClient {

        @Override
        public PaymentResponse initiate(InitiatePaymentRequest request) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Payment service unavailable");
        }
    }
}
