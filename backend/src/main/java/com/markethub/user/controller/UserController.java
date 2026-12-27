package com.markethub.user.controller;

import com.markethub.security.service.AppUser;
import com.markethub.user.dto.UserDtos.SellerApply;
import com.markethub.user.dto.UserDtos.SellerView;
import com.markethub.user.dto.UserDtos.UpdateProfile;
import com.markethub.user.dto.UserDtos.UserView;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.user.service.UserService;

@RestController
@RequiredArgsConstructor
@SecurityRequirement(name = "bearer")
@Tag(name = "Users & Sellers", description = "Authenticated profile management and seller applications")
public class UserController {
    private final UserService service;

    @GetMapping("/api/users/me")
    @Operation(summary = "Get current user profile")
    public UserView me(@AuthenticationPrincipal AppUser me) {
        return service.get(me.id());
    }

    @PutMapping("/api/users/me")
    @Operation(summary = "Update current user's display name")
    public UserView update(@AuthenticationPrincipal AppUser me, @Valid @RequestBody UpdateProfile r) {
        return service.rename(me.id(), r.name());
    }

    @PostMapping("/api/sellers")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Apply to become a seller (Customer)")
    public SellerView apply(@AuthenticationPrincipal AppUser me, @Valid @RequestBody SellerApply r) {
        return service.apply(me.id(), r);
    }

    @GetMapping("/api/sellers/me")
    @Operation(summary = "Get current user's seller profile")
    public SellerView mySeller(@AuthenticationPrincipal AppUser me) {
        return service.mySeller(me.id());
    }
}
