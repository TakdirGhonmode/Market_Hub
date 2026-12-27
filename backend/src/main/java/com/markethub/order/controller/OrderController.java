package com.markethub.order.controller;

import com.markethub.order.dto.OrderViews.OrderView;
import com.markethub.order.dto.OrderViews.PaymentView;
import com.markethub.order.dto.OrderViews.SellerOrderView;
import com.markethub.order.dto.OrderViews.ShipmentView;
import com.markethub.security.service.AppUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.order.enums.PaymentMethod;
import com.markethub.order.service.CheckoutService;
import com.markethub.order.service.OrderService;

@RestController
@RequiredArgsConstructor
@SecurityRequirement(name = "bearer")
@Tag(name = "Orders, Payments & Shipments", description = "Checkout, order tracking, simulated payments, and fulfillment")
public class OrderController {
    private final CheckoutService checkout;
    private final OrderService service;

    public record CheckoutRequest(@NotBlank @Size(max = 500) String shippingAddress) { }

    public record PayRequest(@NotNull Long orderId, @NotNull PaymentMethod method, @NotNull Boolean success) { }

    public record DispatchRequest(
            @NotNull Long sellerOrderId,
            @NotBlank @Size(max = 100) String carrier,
            @NotEmpty @Size(max = 20) List<@NotBlank @Size(max = 80) String> trackingNumbers) { }

    @PostMapping("/api/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Checkout cart and split into seller orders (Customer)")
    public OrderView checkout(@AuthenticationPrincipal AppUser me, @Valid @RequestBody CheckoutRequest r) {
        return checkout.checkout(me.id(), r.shippingAddress());
    }

    @GetMapping("/api/orders")
    @Operation(summary = "List authenticated customer's orders")
    public List<OrderView> mine(@AuthenticationPrincipal AppUser me) {
        return service.mine(me.id());
    }

    @GetMapping("/api/orders/{id}")
    @Operation(summary = "Get customer order by ID (Owner or Admin)")
    public OrderView one(@AuthenticationPrincipal AppUser me, @PathVariable Long id) {
        return service.one(me, id);
    }

    @GetMapping("/api/orders/seller")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "List orders assigned to authenticated seller")
    public List<SellerOrderView> seller(@AuthenticationPrincipal AppUser me) {
        return service.forSeller(me.id());
    }

    @PostMapping("/api/orders/seller-orders/{id}/cancel")
    @Operation(summary = "Cancel a PLACED seller order, restore stock, and refund if paid")
    public SellerOrderView cancel(@AuthenticationPrincipal AppUser me, @PathVariable Long id) {
        return service.cancel(me, id);
    }

    @GetMapping("/api/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all platform orders (Admin)")
    public List<OrderView> all() {
        return service.all();
    }

    @PostMapping("/api/payments")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Simulate payment for customer order (Customer)")
    public PaymentView pay(@AuthenticationPrincipal AppUser me, @Valid @RequestBody PayRequest r) {
        return service.pay(me, r.orderId(), r.method(), r.success());
    }

    @GetMapping("/api/payments/order/{orderId}")
    @Operation(summary = "Get payment details for an order (Owner or Admin)")
    public PaymentView payment(@AuthenticationPrincipal AppUser me, @PathVariable Long orderId) {
        return service.payment(me, orderId);
    }

    @PostMapping("/api/shipments")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Dispatch a PAID, PLACED seller order with tracking numbers (Approved Seller)")
    public ShipmentView dispatch(@AuthenticationPrincipal AppUser me, @Valid @RequestBody DispatchRequest r) {
        return service.dispatch(me, r.sellerOrderId(), r.carrier(), r.trackingNumbers());
    }

    @PatchMapping("/api/shipments/{id}/deliver")
    @Operation(summary = "Mark a dispatched shipment as delivered (Approved Seller or Admin)")
    public ShipmentView deliver(@AuthenticationPrincipal AppUser me, @PathVariable Long id) {
        return service.deliver(me, id);
    }

    @GetMapping("/api/shipments/seller-order/{id}")
    @Operation(summary = "Get shipment for a seller order (Customer, Approved Seller, or Admin)")
    public ShipmentView shipment(@AuthenticationPrincipal AppUser me, @PathVariable Long id) {
        return service.shipment(me, id);
    }
}
