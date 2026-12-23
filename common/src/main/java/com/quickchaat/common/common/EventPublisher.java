package com.quickchaat.common.common;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.amqp.core.MessagePostProcessor;

@Component
public class EventPublisher {

    private final RabbitTemplate rabbitMQ;

    public EventPublisher(RabbitTemplate rabbitMQ) {
        this.rabbitMQ = rabbitMQ;
    }

    /**
     * Publishes after the surrounding DB transaction commits, so consumers never see uncommitted state.
     */
    public void publish(String routingKey, Object event) {
        MessagePostProcessor userContext = message -> {
            Long userId = customerId(event);
            if (userId != null) message.getMessageProperties().setHeader("x-quickchaat-user-id", userId);
            return message;
        };
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    rabbitMQ.convertAndSend(Topology.EXCHANGE, routingKey, event, userContext);
                }
            });
        } else {
            rabbitMQ.convertAndSend(Topology.EXCHANGE, routingKey, event, userContext);
        }
    }

    private Long customerId(Object event) {
        if (event instanceof Events.OrderCreated e) return e.customerId();
        if (event instanceof Events.PaymentInitiated e) return e.customerId();
        if (event instanceof Events.OrderConfirmed e) return e.customerId();
        if (event instanceof Events.OrderStatusChanged e) return e.customerId();
        if (event instanceof Events.OrderReadyForPickup e) return e.customerId();
        if (event instanceof Events.DeliveryAssigned e) return e.customerId();
        if (event instanceof Events.OrderPickedUp e) return e.customerId();
        if (event instanceof Events.OrderDelivered e) return e.customerId();
        if (event instanceof Events.OrderCancelled e) return e.customerId();
        return null;
    }
}
