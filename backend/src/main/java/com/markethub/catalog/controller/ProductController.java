package com.markethub.catalog.controller;

import com.markethub.catalog.service.CatalogService.PageView;
import com.markethub.catalog.service.CatalogService.ProductRequest;
import com.markethub.catalog.service.CatalogService.ProductUpdateRequest;
import com.markethub.catalog.service.CatalogService.ProductView;
import com.markethub.catalog.service.CatalogService.StockView;
import com.markethub.security.service.AppUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.catalog.service.CatalogService;

@RestController
@RequiredArgsConstructor
@Tag(name = "Products & Inventory", description = "Catalog browsing, seller product management, and stock control")
public class ProductController {
    private final CatalogService service;

    public record StockRequest(@NotNull @Min(0) Integer quantity) { }

    @GetMapping("/api/products")
    @Operation(summary = "Search and filter active products with pagination and sorting")
    public PageView<ProductView> search(
            @RequestParam(defaultValue = "") String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        return service.search(q, categoryId, minPrice, maxPrice, page, size, sortBy, direction);
    }

    @GetMapping("/api/products/mine")
    @PreAuthorize("hasRole('SELLER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "List the authenticated seller's own products")
    public PageView<ProductView> myProducts(
            @AuthenticationPrincipal AppUser me,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.myProducts(me.id(), page, size);
    }

    @GetMapping("/api/products/{id}")
    @Operation(summary = "Get active product by ID")
    public ProductView get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping("/api/products")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('SELLER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Create a product with initial inventory (Approved Seller)")
    public ProductView create(@AuthenticationPrincipal AppUser me, @Valid @RequestBody ProductRequest r) {
        return service.create(me.id(), r);
    }

    @PutMapping("/api/products/{id}")
    @PreAuthorize("hasRole('SELLER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Update an owned product without altering SKU or stock (Approved Seller)")
    public ProductView update(
            @AuthenticationPrincipal AppUser me,
            @PathVariable Long id,
            @Valid @RequestBody ProductUpdateRequest r) {
        return service.update(me.id(), id, r);
    }

    @DeleteMapping("/api/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('SELLER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Soft-delete (deactivate) an owned product (Approved Seller)")
    public void delete(@AuthenticationPrincipal AppUser me, @PathVariable Long id) {
        service.deactivate(me.id(), id);
    }

    @GetMapping("/api/inventory/{productId}")
    @PreAuthorize("hasRole('SELLER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "View stock for an owned product (Approved Seller)")
    public StockView stock(@AuthenticationPrincipal AppUser me, @PathVariable Long productId) {
        return service.stock(me.id(), productId);
    }

    @PutMapping("/api/inventory/{productId}")
    @PreAuthorize("hasRole('SELLER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Set stock level for an owned product with pessimistic lock (Approved Seller)")
    public StockView setStock(
            @AuthenticationPrincipal AppUser me,
            @PathVariable Long productId,
            @Valid @RequestBody StockRequest r) {
        return service.setStock(me.id(), productId, r.quantity());
    }
}
