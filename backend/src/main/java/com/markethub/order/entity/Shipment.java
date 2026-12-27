package com.markethub.order.entity;

import com.markethub.common.entity.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;
import lombok.Getter;
import lombok.Setter;
import com.markethub.order.enums.OrderStatus;

@Entity
@Table(name = "shipments")
@Getter
@Setter
public class Shipment extends BaseEntity {
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "seller_order_id")
    private SellerOrder sellerOrder;

    private String carrier;

    @Enumerated(EnumType.STRING)
    private OrderStatus status = OrderStatus.DISPATCHED;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @ElementCollection
    @CollectionTable(name = "shipment_packages", joinColumns = @JoinColumn(name = "shipment_id"))
    @Column(name = "tracking_number")
    private Set<String> trackingNumbers = new LinkedHashSet<>();
}
