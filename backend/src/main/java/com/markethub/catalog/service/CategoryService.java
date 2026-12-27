package com.markethub.catalog.service;

import com.markethub.common.exception.ApiException;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.catalog.entity.Category;
import com.markethub.catalog.repository.CategoryRepository;
import com.markethub.catalog.repository.ProductRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService {
    private final CategoryRepository categories;
    private final ProductRepository products;

    public record CategoryRequest(@NotBlank @Size(max = 100) String name, @Size(max = 500) String description) { }
    public record CategoryView(Long id, String name, String description) {
        static CategoryView of(Category c) { return new CategoryView(c.getId(), c.getName(), c.getDescription()); }
    }

    @Transactional(readOnly = true)
    public List<CategoryView> all() {
        return categories.findAll(Sort.by("name")).stream().map(CategoryView::of).toList();
    }

    @Transactional(readOnly = true)
    public CategoryView get(Long id) {
        return CategoryView.of(findOrThrow(id));
    }

    public CategoryView create(CategoryRequest r) {
        String name = r.name().trim();
        if (categories.existsByNameIgnoreCase(name)) throw ApiException.conflict("Category already exists");
        Category c = new Category();
        c.setName(name);
        c.setDescription(r.description());
        return CategoryView.of(categories.save(c));
    }

    public CategoryView update(Long id, CategoryRequest r) {
        Category c = findOrThrow(id);
        String name = r.name().trim();
        if (categories.existsByNameIgnoreCaseAndIdNot(name, id)) throw ApiException.conflict("Category already exists");
        c.setName(name);
        c.setDescription(r.description());
        return CategoryView.of(categories.save(c));
    }

    public void delete(Long id) {
        Category c = findOrThrow(id);
        if (products.existsByCategoryId(id)) throw ApiException.conflict("Category has products");
        categories.delete(c);
    }

    private Category findOrThrow(Long id) {
        return categories.findById(id).orElseThrow(() -> ApiException.notFound("Category"));
    }
}
