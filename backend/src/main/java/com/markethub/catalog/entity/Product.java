package com.markethub.catalog.entity;

import com.markethub.common.entity.BaseEntity;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.enums.SellerStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "products")
@Getter
@Setter
public class Product extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "seller_id")
    private SellerProfile seller;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    private String sku;
    private String name;

    @Column(length = 2000)
    private String description;

    private BigDecimal price;
    private boolean active = true;

    public boolean isSellable() {
        return active && seller.getStatus() == SellerStatus.APPROVED;
    }
}
