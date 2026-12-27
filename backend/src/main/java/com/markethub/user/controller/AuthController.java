package com.markethub.user.controller;

import com.markethub.user.dto.UserDtos.AuthResponse;
import com.markethub.user.dto.UserDtos.Login;
import com.markethub.user.dto.UserDtos.Register;
import com.markethub.user.dto.UserDtos.UserView;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.user.service.AuthService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Registration and JWT login")
public class AuthController {
    private final AuthService auth;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new customer account")
    public UserView register(@Valid @RequestBody Register r) {
        return auth.register(r);
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate and receive a Bearer JWT token")
    public AuthResponse login(@Valid @RequestBody Login r) {
        return auth.login(r);
    }
}
