package com.markethub.review.service;

import com.markethub.catalog.repository.ProductRepository;
import com.markethub.common.exception.ApiException;
import com.markethub.order.repository.OrderItemRepository;
import com.markethub.security.service.AppUser;
import com.markethub.user.enums.Role;
import com.markethub.user.repository.UserRepository;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.review.entity.Review;
import com.markethub.review.repository.ReviewRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewService {
    private final ReviewRepository reviews;
    private final OrderItemRepository orderItems;
    private final ProductRepository products;
    private final UserRepository users;

    public record ReviewRequest(@NotNull Long productId, @Min(1) @Max(5) int rating, @Size(max = 1000) String comment) { }
    public record ReviewUpdateRequest(@Min(1) @Max(5) int rating, @Size(max = 1000) String comment) { }
    public record ReviewView(Long id, Long productId, String customerName, int rating, String comment) {
        static ReviewView of(Review r) {
            return new ReviewView(r.getId(), r.getProduct().getId(), r.getCustomer().getName(), r.getRating(), r.getComment());
        }
    }

    @Transactional(readOnly = true)
    public List<ReviewView> listByProduct(Long productId) {
        return reviews.findByProductIdOrderByIdDesc(productId).stream().map(ReviewView::of).toList();
    }

    public ReviewView create(AppUser me, ReviewRequest r) {
        if (!orderItems.wasDelivered(r.productId(), me.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can review only products delivered to you");
        }
        if (reviews.existsByProductIdAndCustomerId(r.productId(), me.id())) {
            throw ApiException.conflict("Already reviewed");
        }
        Review x = new Review();
        x.setProduct(products.getReferenceById(r.productId()));
        x.setCustomer(users.findById(me.id()).orElseThrow(() -> ApiException.notFound("User")));
        x.setRating(r.rating());
        x.setComment(r.comment());
        return ReviewView.of(reviews.save(x));
    }

    public ReviewView update(AppUser me, Long id, ReviewUpdateRequest r) {
        Review x = reviews.findById(id).filter(v -> v.getCustomer().getId().equals(me.id()))
                .orElseThrow(() -> ApiException.notFound("Review"));
        x.setRating(r.rating());
        x.setComment(r.comment());
        return ReviewView.of(x);
    }

    public void delete(AppUser me, Long id) {
        Review x = reviews.findById(id).filter(v -> me.role() == Role.ADMIN || v.getCustomer().getId().equals(me.id()))
                .orElseThrow(() -> ApiException.notFound("Review"));
        reviews.delete(x);
    }
}
