package com.quickchaat.common.common;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeoutException;

/** Request/reply helper for private service-to-service RabbitMQ RPC queues. */
@Component
public class RpcClient {
    private final RabbitTemplate rabbit;
    private final long timeoutMillis;

    public RpcClient(RabbitTemplate rabbit,
                     @Value("${quickchaat.rabbit.rpc-timeout-ms:5000}") long timeoutMillis) {
        this.rabbit = rabbit;
        this.timeoutMillis = timeoutMillis;
        this.rabbit.setReplyTimeout(timeoutMillis);
    }

    public <T> T call(String queue, Object request, Class<T> responseType) {
        Object response = rabbit.convertSendAndReceive(queue, request, message -> {
            message.getMessageProperties().setHeader("x-quickchaat-rpc", true);
            return message;
        });
        if (response == null) throw new IllegalStateException("RabbitMQ RPC timed out for " + queue);
        if (!responseType.isInstance(response))
            throw new IllegalStateException("Unexpected RabbitMQ RPC response from " + queue);
        return responseType.cast(response);
    }
}
