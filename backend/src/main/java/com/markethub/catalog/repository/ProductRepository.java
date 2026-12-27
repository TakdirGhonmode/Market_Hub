package com.markethub.catalog.repository;

import java.math.BigDecimal;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.markethub.catalog.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
    @EntityGraph(attributePaths = {"seller", "category"})
    @Query("select p from Product p where p.active = true and p.seller.status = com.markethub.user.enums.SellerStatus.APPROVED "
            + "and (:categoryId is null or p.category.id = :categoryId) "
            + "and (:minPrice is null or p.price >= :minPrice) "
            + "and (:maxPrice is null or p.price <= :maxPrice) "
            + "and lower(p.name) like lower(concat('%', :q, '%'))")
    Page<Product> search(
            @Param("q") String q,
            @Param("categoryId") Long categoryId,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable page);

    @EntityGraph(attributePaths = {"seller", "category"})
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findWithDetailsById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"seller", "category"})
    Page<Product> findBySellerId(Long sellerId, Pageable page);

    boolean existsBySku(String sku);

    boolean existsByCategoryId(Long categoryId);
}
