package com.quickchaat.delivery.messaging;

import com.quickchaat.common.common.Events.*;
import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.Topology;
import com.quickchaat.delivery.service.DeliveryService;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

@Configuration
class DeliveryRabbitConfig {
    @Bean
    Declarables deliveryQueues(TopicExchange exchange) {
        Queue ready = QueueBuilder.durable("delivery.ready-for-pickup.queue").build();
        Queue cancelled = QueueBuilder.durable("delivery.order-cancelled.queue").build();
        return new Declarables(
                ready,
                cancelled,
                BindingBuilder.bind(ready).to(exchange).with(Topology.ORDER_READY),
                BindingBuilder.bind(cancelled).to(exchange).with(Topology.ORDER_CANCELLED)
        );
    }
}

@Component
@RequiredArgsConstructor
class DeliveryListener {
    @Autowired
    private DeliveryService deliveryService;

    @RabbitListener(queues = "delivery.ready-for-pickup.queue")
    void on(OrderReadyForPickup event) {
        deliveryService.onReadyForPickup(event);
    }

    @RabbitListener(queues = "delivery.order-cancelled.queue")
    void on(OrderCancelled event) {
        deliveryService.onOrderCancelled(event);
    }
}
