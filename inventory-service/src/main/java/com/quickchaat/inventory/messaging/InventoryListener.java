package com.quickchaat.inventory.messaging;

import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.Events;
import com.quickchaat.common.common.Topology;
import com.quickchaat.inventory.service.InventoryService;

import java.util.ArrayList;
import java.util.List;

import lombok.RequiredArgsConstructor;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

@Configuration
class InventoryRabbitConfig {
    @Bean
    Declarables inventoryQueues(TopicExchange exchange) {
        List<Declarable> declarable = new ArrayList<>();
        for (String[] part : new String[][]{
                {"inventory.order-created.queue", Topology.ORDER_CREATED},
                {"inventory.order-cancelled.queue", Topology.ORDER_CANCELLED},
                {"inventory.payment-successful.queue", Topology.PAYMENT_SUCCESS}
            }
        ) {
//            part[0]="inventory.order-created.queue" (Queue name)
//            part[1]=Topology.ORDER_CREATED (Routing key)
            Queue queue = QueueBuilder.durable(part[0]).build();
            declarable.add(queue);
            declarable.add(BindingBuilder.bind(queue).to(exchange).with(part[1]));
        }
        return new Declarables(declarable);
    }
}

@Component
@RequiredArgsConstructor
class InventoryListener {
    @Autowired
    private InventoryService inventory;

    @RabbitListener(queues = "inventory.order-created.queue")
    void on(Events.OrderCreated event) {
        inventory.handleOrderCreated(event);
    }

    @RabbitListener(queues = "inventory.order-cancelled.queue")
    void on(Events.OrderCancelled event) {
        inventory.releaseForOrder(event.orderId());
    }

    @RabbitListener(queues = "inventory.payment-successful.queue")
    void on(Events.PaymentSuccessful event) {
        inventory.confirmForOrder(event.orderId());
    }
}
