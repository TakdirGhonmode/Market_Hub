package com.markethub.review.controller;

import com.markethub.review.service.ReviewService.ReviewRequest;
import com.markethub.review.service.ReviewService.ReviewUpdateRequest;
import com.markethub.review.service.ReviewService.ReviewView;
import com.markethub.security.service.AppUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.markethub.review.service.ReviewService;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Verified-purchase product reviews")
public class ReviewController {
    private final ReviewService service;

    @GetMapping("/product/{productId}")
    @Operation(summary = "List reviews for a product")
    public List<ReviewView> list(@PathVariable Long productId) {
        return service.listByProduct(productId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CUSTOMER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Create review for a delivered product (Customer)")
    public ReviewView create(@AuthenticationPrincipal AppUser me, @Valid @RequestBody ReviewRequest r) {
        return service.create(me, r);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Update own review (Customer)")
    public ReviewView update(
            @AuthenticationPrincipal AppUser me,
            @PathVariable Long id,
            @Valid @RequestBody ReviewUpdateRequest r) {
        return service.update(me, id, r);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "bearer")
    @Operation(summary = "Delete own review or moderate as Admin")
    public void delete(@AuthenticationPrincipal AppUser me, @PathVariable Long id) {
        service.delete(me, id);
    }
}
