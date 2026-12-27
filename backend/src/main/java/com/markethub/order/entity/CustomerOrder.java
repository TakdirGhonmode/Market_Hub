package com.markethub.order.entity;

import com.markethub.common.entity.BaseEntity;
import com.markethub.user.entity.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.BatchSize;

@Entity
@Table(name = "customer_orders")
@Getter
@Setter
public class CustomerOrder extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id")
    private User customer;

    @Column(name = "shipping_address")
    private String shippingAddress;

    private BigDecimal total;

    @BatchSize(size = 50)
    @OneToMany(mappedBy = "customerOrder", cascade = CascadeType.PERSIST)
    private List<SellerOrder> sellerOrders = new ArrayList<>();
}
