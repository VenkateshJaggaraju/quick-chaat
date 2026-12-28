package com.quickchaat.delivery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.quickchaat")
@EnableFeignClients
@EnableScheduling
public class DeliveryServiceApplication {
    public static void main(String[] args) {
        System.out.println("***********************************************************************");
        System.out.println("POSTGRES_URL=[" + System.getenv("POSTGRES_URL") + "]");
        System.out.println("***********************************************************************");
        SpringApplication.run(DeliveryServiceApplication.class, args);
    }
}
