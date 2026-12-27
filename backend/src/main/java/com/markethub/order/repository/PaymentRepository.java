package com.markethub.order.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.markethub.order.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByCustomerOrderId(Long customerOrderId);
}
