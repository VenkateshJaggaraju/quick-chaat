package com.quickchaat.userservice.controller;

import com.quickchaat.userservice.dto.Dtos.InternalUserResponse;
import com.quickchaat.userservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InternalUserController {
    @Autowired
    private UserService userService;

    @GetMapping("/internal/users/{id}")
    public InternalUserResponse get(@PathVariable Long id) {
        var user = userService.get(id);
        return new InternalUserResponse(user.id(), user.email());
    }
}
