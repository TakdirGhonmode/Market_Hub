package com.markethub.order.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.markethub.order.entity.Shipment;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {
    Optional<Shipment> findBySellerOrderId(Long sellerOrderId);
}
