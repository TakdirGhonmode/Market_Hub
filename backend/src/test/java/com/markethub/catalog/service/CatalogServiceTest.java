package com.markethub.catalog.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.common.exception.ApiException;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.enums.SellerStatus;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.markethub.catalog.entity.Category;
import com.markethub.catalog.entity.Product;
import com.markethub.catalog.repository.CategoryRepository;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.catalog.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class CatalogServiceTest {
    @Mock ProductRepository products;
    @Mock InventoryRepository inventory;
    @Mock CategoryRepository categories;
    @Mock SellerProfileRepository sellers;
    @InjectMocks CatalogService service;

    @Test
    void searchRejectsMinPriceGreaterThanMaxPrice() {
        ApiException ex = assertThrows(ApiException.class, () ->
                service.search("", null, new BigDecimal("500"), new BigDecimal("100"), 0, 10, "price", "asc"));
        assertEquals(HttpStatus.BAD_REQUEST, ex.status);
    }

    @Test
    void suspendedSellerCannotUpdateOrManageStock() {
        SellerProfile suspended = new SellerProfile();
        suspended.setId(1L);
        suspended.setStatus(SellerStatus.SUSPENDED);
        when(sellers.findByUserId(10L)).thenReturn(Optional.of(suspended));

        ApiException ex = assertThrows(ApiException.class, () -> service.setStock(10L, 100L, 5));
        assertEquals(HttpStatus.FORBIDDEN, ex.status);
    }

    @Test
    void updateDoesNotLeakOtherSellersProduct() {
        SellerProfile s2 = new SellerProfile();
        s2.setId(2L);
        s2.setStatus(SellerStatus.APPROVED);
        SellerProfile s1 = new SellerProfile();
        s1.setId(1L);
        Product p = new Product();
        p.setId(100L);
        p.setSeller(s1);
        when(sellers.findByUserId(20L)).thenReturn(Optional.of(s2));
        when(products.findById(100L)).thenReturn(Optional.of(p));

        ApiException ex = assertThrows(ApiException.class, () -> service.update(20L, 100L,
                new CatalogService.ProductUpdateRequest(1L, "New Name", "desc", new BigDecimal("99.00"), null)));
        assertEquals(HttpStatus.NOT_FOUND, ex.status);
    }

    @Test
    void updatePreservesActiveFlagWhenNull() {
        SellerProfile s1 = new SellerProfile();
        s1.setId(1L);
        s1.setStoreName("Store 1");
        s1.setStatus(SellerStatus.APPROVED);
        Category cat = new Category();
        cat.setId(3L);
        Product p = new Product();
        p.setId(100L);
        p.setSeller(s1);
        p.setSku("SKU-1");
        p.setActive(false);

        when(sellers.findByUserId(10L)).thenReturn(Optional.of(s1));
        when(products.findById(100L)).thenReturn(Optional.of(p));
        when(categories.findById(3L)).thenReturn(Optional.of(cat));

        var view = service.update(10L, 100L,
                new CatalogService.ProductUpdateRequest(3L, "Updated", "desc", new BigDecimal("49.50"), null));
        assertFalse(view.active());
        assertEquals("SKU-1", view.sku());
        assertEquals(new BigDecimal("49.50"), view.price());
    }
}
