package com.markethub.catalog.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.markethub.catalog.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
