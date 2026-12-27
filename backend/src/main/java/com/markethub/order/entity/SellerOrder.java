package com.markethub.order.entity;

import com.markethub.common.entity.BaseEntity;
import com.markethub.user.entity.SellerProfile;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
import com.markethub.order.enums.OrderStatus;

@Entity
@Table(name = "seller_orders")
@Getter
@Setter
public class SellerOrder extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_order_id")
    private CustomerOrder customerOrder;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "seller_id")
    private SellerProfile seller;

    private BigDecimal subtotal;

    @Enumerated(EnumType.STRING)
    private OrderStatus status = OrderStatus.PLACED;

    @BatchSize(size = 50)
    @OneToMany(mappedBy = "sellerOrder", cascade = CascadeType.PERSIST)
    private List<OrderItem> items = new ArrayList<>();
}
