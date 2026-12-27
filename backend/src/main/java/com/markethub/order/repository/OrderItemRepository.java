package com.markethub.order.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.markethub.order.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("select count(i) > 0 from OrderItem i where i.product.id = :productId "
            + "and i.sellerOrder.customerOrder.customer.id = :customerId "
            + "and i.sellerOrder.status = com.markethub.order.enums.OrderStatus.DELIVERED")
    boolean wasDelivered(@Param("productId") Long productId, @Param("customerId") Long customerId);
}
