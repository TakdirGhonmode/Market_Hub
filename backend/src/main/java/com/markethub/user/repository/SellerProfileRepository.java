package com.markethub.user.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.markethub.user.entity.SellerProfile;

public interface SellerProfileRepository extends JpaRepository<SellerProfile, Long> {
    Optional<SellerProfile> findByUserId(Long userId);

    boolean existsByStoreName(String storeName);

    @EntityGraph(attributePaths = "user")
    @Query("select s from SellerProfile s order by s.id desc")
    List<SellerProfile> findAllWithUser();
}
