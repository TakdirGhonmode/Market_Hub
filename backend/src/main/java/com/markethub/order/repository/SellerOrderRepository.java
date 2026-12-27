package com.markethub.order.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.markethub.order.entity.SellerOrder;

public interface SellerOrderRepository extends JpaRepository<SellerOrder, Long> {
    @EntityGraph(attributePaths = {"customerOrder", "seller"})
    List<SellerOrder> findBySellerIdOrderByIdDesc(Long sellerId);

    @Query("select s.customerOrder.id from SellerOrder s where s.id = :id")
    Optional<Long> customerOrderIdOf(@Param("id") Long id);
}
