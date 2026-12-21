package com.quickchaat.menu.client;

import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpHeaders;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** Forwards the authenticated owner's token to the protected restaurant-service lookup. */
public class RestaurantFeignConfig {
    @Bean
    RequestInterceptor forwardAuthorizationHeader() {
        return request -> {
            var attributes = RequestContextHolder.getRequestAttributes();
            if (attributes instanceof ServletRequestAttributes servletAttributes) {
                String authorization = servletAttributes.getRequest()
                        .getHeader(HttpHeaders.AUTHORIZATION);
                if (authorization != null && !authorization.isBlank()) {
                    request.header(HttpHeaders.AUTHORIZATION, authorization);
                }
            }
        };
    }
}
