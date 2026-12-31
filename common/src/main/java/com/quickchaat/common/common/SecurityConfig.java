package com.quickchaat.common.common;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@Import(QuickChaatJwtAuthenticationConverter.class)
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    @Order(2)
    SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            QuickChaatJwtAuthenticationConverter jwtAuthenticationConverter
    ) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**")
                        .permitAll()

                        // Service-to-service endpoints called by Feign clients.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/internal/restaurants/**",
                                "/internal/orders/**",
                                "/internal/users/**"
                        )
                        .permitAll()
                        .requestMatchers(
                                HttpMethod.POST,
                                "/internal/deliveries/**",
                                "/internal/inventory/reservations/**",
                                "/internal/menu-items/validate",
                                "/internal/notifications/**",
                                "/internal/payments/initiate"
                        )
                        .permitAll()

                        .requestMatchers("/api/payments/webhooks/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/restaurants/**",
                                "/api/menu-items/**"
                        )
                        .permitAll()

                        .anyRequest()
                        .authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt ->
                        jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                )
                .build();
    }
}
