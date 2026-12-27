package com.markethub.review.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.catalog.repository.ProductRepository;
import com.markethub.common.exception.ApiException;
import com.markethub.order.repository.OrderItemRepository;
import com.markethub.security.service.AppUser;
import com.markethub.user.enums.Role;
import com.markethub.user.entity.User;
import com.markethub.user.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.markethub.review.entity.Review;
import com.markethub.review.repository.ReviewRepository;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {
    @Mock ReviewRepository reviews;
    @Mock OrderItemRepository orderItems;
    @Mock ProductRepository products;
    @Mock UserRepository users;
    @InjectMocks ReviewService service;

    @Test
    void createRequiresDeliveredPurchase() {
        when(orderItems.wasDelivered(10L, 1L)).thenReturn(false);
        AppUser customer = new AppUser(1L, "c@test.local", "h", Role.CUSTOMER, true);
        ApiException ex = assertThrows(ApiException.class,
                () -> service.create(customer, new ReviewService.ReviewRequest(10L, 5, "Nice")));
        assertEquals(HttpStatus.FORBIDDEN, ex.status);
    }

    @Test
    void createRejectsDuplicateReview() {
        when(orderItems.wasDelivered(10L, 1L)).thenReturn(true);
        when(reviews.existsByProductIdAndCustomerId(10L, 1L)).thenReturn(true);
        AppUser customer = new AppUser(1L, "c@test.local", "h", Role.CUSTOMER, true);
        ApiException ex = assertThrows(ApiException.class,
                () -> service.create(customer, new ReviewService.ReviewRequest(10L, 4, "Again")));
        assertEquals(HttpStatus.CONFLICT, ex.status);
    }

    @Test
    void updateEnforcesOwnership() {
        User owner = new User();
        owner.setId(99L);
        Review r = new Review();
        r.setId(5L);
        r.setCustomer(owner);
        when(reviews.findById(5L)).thenReturn(Optional.of(r));

        AppUser other = new AppUser(2L, "other@test.local", "h", Role.CUSTOMER, true);
        ApiException ex = assertThrows(ApiException.class,
                () -> service.update(other, 5L, new ReviewService.ReviewUpdateRequest(3, "Edited")));
        assertEquals(HttpStatus.NOT_FOUND, ex.status);
    }
}
