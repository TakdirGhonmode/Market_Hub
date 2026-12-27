package com.markethub.user.entity;

import com.markethub.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import com.markethub.user.enums.SellerStatus;

@Entity
@Table(name = "seller_profiles")
@Getter
@Setter
public class SellerProfile extends BaseEntity {
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "store_name")
    private String storeName;

    private String description;

    @Enumerated(EnumType.STRING)
    private SellerStatus status = SellerStatus.PENDING;
}
