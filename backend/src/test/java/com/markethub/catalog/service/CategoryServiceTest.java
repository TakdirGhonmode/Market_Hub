package com.markethub.catalog.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.common.exception.ApiException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.markethub.catalog.entity.Category;
import com.markethub.catalog.repository.CategoryRepository;
import com.markethub.catalog.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {
    @Mock CategoryRepository categories;
    @Mock ProductRepository products;
    @InjectMocks CategoryService service;

    @Test
    void getMissingCategoryReturnsNotFound() {
        when(categories.findById(99L)).thenReturn(Optional.empty());
        ApiException ex = assertThrows(ApiException.class, () -> service.get(99L));
        assertEquals(HttpStatus.NOT_FOUND, ex.status);
    }

    @Test
    void updateRejectsDuplicateNameOnDifferentCategory() {
        Category existing = new Category();
        existing.setId(1L);
        existing.setName("Books");
        when(categories.findById(1L)).thenReturn(Optional.of(existing));
        when(categories.existsByNameIgnoreCaseAndIdNot("Electronics", 1L)).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class,
                () -> service.update(1L, new CategoryService.CategoryRequest("Electronics", "desc")));
        assertEquals(HttpStatus.CONFLICT, ex.status);
        verify(categories, never()).save(any());
    }

    @Test
    void deleteChecksExistenceAndLinkedProducts() {
        when(categories.findById(99L)).thenReturn(Optional.empty());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ApiException.class, () -> service.delete(99L)).status);

        Category c = new Category();
        c.setId(2L);
        when(categories.findById(2L)).thenReturn(Optional.of(c));
        when(products.existsByCategoryId(2L)).thenReturn(true);
        assertEquals(HttpStatus.CONFLICT, assertThrows(ApiException.class, () -> service.delete(2L)).status);
        verify(categories, never()).delete(any());
    }
}
