package com.quickchaat.userservice.config;

import com.quickchaat.common.common.QuickChaatJwtAuthenticationConverter;
import com.quickchaat.common.common.JwtDecoderConfig;
import com.quickchaat.userservice.security.OAuthLoginSuccessHandler;
import com.quickchaat.userservice.security.QuickChaatOAuth2UserService;
import com.quickchaat.userservice.security.QuickChaatUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@Import({QuickChaatJwtAuthenticationConverter.class, JwtDecoderConfig.class})
public class UserServiceSecurityConfig {

    @Autowired
    private QuickChaatUserDetailsService userDetailsService;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private OAuthLoginSuccessHandler oauthLoginSuccessHandler;

    @Autowired
    private QuickChaatOAuth2UserService oauth2UserService;

    @Bean
    DaoAuthenticationProvider daoAuthenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    AuthenticationManager authenticationManager(DaoAuthenticationProvider provider) {
        return new ProviderManager(provider);
    }

    @Bean
    @Order(1)
    SecurityFilterChain userServiceSecurityFilterChain(HttpSecurity http,
                                                       DaoAuthenticationProvider provider,
                                                       QuickChaatJwtAuthenticationConverter jwtAuthenticationConverter) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                // OAuth2 authorization state needs a short-lived session; API calls remain bearer-JWT based.
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                .authenticationProvider(provider)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**", "/oauth2/**", "/login/**", "/error")
                        .permitAll()
                        .requestMatchers("/verify-registration.html")
                        .permitAll()

                        .requestMatchers(HttpMethod.GET, "/actuator/health", "/internal/users/**")
                        .permitAll()
                        .anyRequest()
                        .authenticated()
                ).oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo.userService(oauth2UserService))
                        .successHandler(oauthLoginSuccessHandler))
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt ->
                        jwt.jwtAuthenticationConverter(jwtAuthenticationConverter)))
                .build();
    }
}
