package com.markethub.review.repository;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import com.markethub.review.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    @EntityGraph(attributePaths = {"product", "customer"})
    List<Review> findByProductIdOrderByIdDesc(Long productId);

    boolean existsByProductIdAndCustomerId(Long productId, Long customerId);
}
