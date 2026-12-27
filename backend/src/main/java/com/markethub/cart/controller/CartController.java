package com.markethub.cart.controller;

import com.markethub.cart.service.CartService.CartView;
import com.markethub.security.service.AppUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.cart.service.CartService;

@RestController
@RequestMapping("/api/cart")
@PreAuthorize("hasRole('CUSTOMER')")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearer")
@Tag(name = "Cart", description = "Customer shopping cart operations")
public class CartController {
    private final CartService service;

    public record AddItem(@NotNull Long productId, @Min(1) @Max(1000) int quantity) { }

    public record Quantity(@Min(1) @Max(1000) int quantity) { }

    @GetMapping
    @Operation(summary = "View current customer cart")
    public CartView view(@AuthenticationPrincipal AppUser me) {
        return service.view(me.id());
    }

    @PostMapping("/items")
    @Operation(summary = "Add product to cart")
    public CartView add(@AuthenticationPrincipal AppUser me, @Valid @RequestBody AddItem r) {
        return service.add(me.id(), r.productId(), r.quantity());
    }

    @PutMapping("/items/{productId}")
    @Operation(summary = "Update item quantity in cart")
    public CartView update(@AuthenticationPrincipal AppUser me, @PathVariable Long productId, @Valid @RequestBody Quantity r) {
        return service.update(me.id(), productId, r.quantity());
    }

    @DeleteMapping("/items/{productId}")
    @Operation(summary = "Remove a product from cart")
    public CartView remove(@AuthenticationPrincipal AppUser me, @PathVariable Long productId) {
        return service.remove(me.id(), productId);
    }

    @DeleteMapping
    @Operation(summary = "Clear all items from cart")
    public CartView clear(@AuthenticationPrincipal AppUser me) {
        return service.clear(me.id());
    }
}
