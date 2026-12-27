package com.markethub.user.controller;

import com.markethub.security.service.AppUser;
import com.markethub.user.dto.UserDtos.SellerView;
import com.markethub.user.dto.UserDtos.UserView;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.user.enums.SellerStatus;
import com.markethub.user.service.UserService;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearer")
@Tag(name = "Admin", description = "Platform administration for users and sellers")
public class AdminController {
    private final UserService service;

    @GetMapping("/users")
    @Operation(summary = "List all users (Admin)")
    public List<UserView> users() {
        return service.all();
    }

    @PatchMapping("/users/{id}")
    @Operation(summary = "Enable or disable a user account (Admin)")
    public UserView enable(
            @AuthenticationPrincipal AppUser me,
            @PathVariable Long id,
            @RequestParam boolean enabled) {
        return service.setEnabled(me.id(), id, enabled);
    }

    @GetMapping("/sellers")
    @Operation(summary = "List all seller profiles (Admin)")
    public List<SellerView> sellers() {
        return service.allSellers();
    }

    @PatchMapping("/sellers/{id}")
    @Operation(summary = "Approve, suspend, or set seller status (Admin)")
    public SellerView status(@PathVariable Long id, @RequestParam SellerStatus status) {
        return service.setSellerStatus(id, status);
    }
}
