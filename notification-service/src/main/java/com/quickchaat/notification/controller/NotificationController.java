package com.quickchaat.notification.controller;

import org.springframework.beans.factory.annotation.Autowired;
import com.quickchaat.common.common.AuthUser;
import com.quickchaat.common.common.PageResponse;
import com.quickchaat.notification.dto.Dtos.NotificationResponse;
import com.quickchaat.notification.dto.Dtos.PreferencesResponse;
import com.quickchaat.notification.dto.Dtos.EmailRequest;
import com.quickchaat.notification.dto.Dtos.PrefsRequest;
import com.quickchaat.notification.dto.Dtos.SendRequest;
import com.quickchaat.notification.service.NotificationService;
import jakarta.validation.Valid;

import java.util.Map;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class NotificationController {
    @Autowired
    private NotificationService notificationService;

    @PostMapping("/internal/notifications/email")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void sendEmail(@Valid @RequestBody EmailRequest request) {
        notificationService.sendEmail(request.to(), request.subject(), request.body());
    }

    @GetMapping("/api/notifications")
    @PreAuthorize("isAuthenticated()")
    public PageResponse<NotificationResponse> list(@AuthenticationPrincipal AuthUser user,
                                                   Pageable pageable) {
        return notificationService.list(user.id(), pageable);
    }

    @GetMapping("/api/notifications/unread-count")
    @PreAuthorize("isAuthenticated()")
    public Map<String, Long> unread(@AuthenticationPrincipal AuthUser user) {
        return Map.of("count", notificationService.unread(user.id()));
    }

    @GetMapping("/api/notifications/preferences")
    @PreAuthorize("isAuthenticated()")
    public PreferencesResponse prefs(@AuthenticationPrincipal AuthUser user) {
        return notificationService.prefs(user.id());
    }

    @PutMapping("/api/notifications/preferences")
    @PreAuthorize("isAuthenticated()")
    public PreferencesResponse savePrefs(@AuthenticationPrincipal AuthUser user, @RequestBody PrefsRequest request) {
        return notificationService.savePrefs(user.id(), request.email(), request.sms(), request.push());
    }

    @PatchMapping("/api/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("isAuthenticated()")
    public void readAll(@AuthenticationPrincipal AuthUser user) {
        notificationService.markAllRead(user.id());
    }

    @GetMapping("/api/notifications/{id}")
    @PreAuthorize("isAuthenticated()")
    public NotificationResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable String id) {
        return notificationService.get(user.id(), id);
    }

    @PatchMapping("/api/notifications/{id}/read")
    @PreAuthorize("isAuthenticated()")
    public NotificationResponse read(@AuthenticationPrincipal AuthUser user, @PathVariable String id) {
        return notificationService.markRead(user.id(), id);
    }

    @PostMapping("/internal/notifications/send")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void send(@Valid @RequestBody SendRequest request) {
        notificationService.send(request.userId(), request.type() == null ? "GENERAL" : request.type(), request.title(), request.body());
    }
}
