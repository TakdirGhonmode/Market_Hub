package com.markethub.cart.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.cart.entity.Cart;
import com.markethub.cart.repository.CartItemRepository;
import com.markethub.cart.repository.CartRepository;
import com.markethub.catalog.entity.Inventory;
import com.markethub.catalog.entity.Product;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.catalog.repository.ProductRepository;
import com.markethub.common.exception.ApiException;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.enums.SellerStatus;
import com.markethub.user.repository.UserRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {
    @Mock CartRepository carts;
    @Mock CartItemRepository items;
    @Mock ProductRepository products;
    @Mock InventoryRepository inventory;
    @Mock UserRepository users;
    @InjectMocks CartService service;

    @Test
    void clearDeletesItemsAndReturnsEmptyCart() {
        Cart c = new Cart();
        c.setId(5L);
        when(carts.lockByUserId(1L)).thenReturn(Optional.of(c));

        var view = service.clear(1L);
        verify(items).deleteByCartId(5L);
        verify(items).flush();
        assertTrue(view.items().isEmpty());
        assertEquals(BigDecimal.ZERO, view.total());
    }

    @Test
    void addRejectsQuantityExceedingStock() {
        Cart c = new Cart();
        c.setId(5L);
        SellerProfile sp = new SellerProfile();
        sp.setStatus(SellerStatus.APPROVED);
        Product p = new Product();
        p.setId(10L);
        p.setSeller(sp);
        p.setActive(true);
        p.setPrice(new BigDecimal("100.00"));
        Inventory inv = new Inventory();
        inv.setQuantity(2);

        when(carts.lockByUserId(1L)).thenReturn(Optional.of(c));
        when(items.findByCartIdAndProductId(5L, 10L)).thenReturn(Optional.empty());
        when(products.findById(10L)).thenReturn(Optional.of(p));
        when(inventory.findByProductId(10L)).thenReturn(Optional.of(inv));

        ApiException ex = assertThrows(ApiException.class, () -> service.add(1L, 10L, 3));
        assertEquals(HttpStatus.CONFLICT, ex.status);
        verify(items, never()).saveAndFlush(any());
    }

    @Test
    void addRejectsInactiveOrUnsellableProduct() {
        Cart c = new Cart();
        c.setId(5L);
        SellerProfile sp = new SellerProfile();
        sp.setStatus(SellerStatus.SUSPENDED);
        Product p = new Product();
        p.setId(10L);
        p.setSeller(sp);
        p.setActive(true);

        when(carts.lockByUserId(1L)).thenReturn(Optional.of(c));
        when(items.findByCartIdAndProductId(5L, 10L)).thenReturn(Optional.empty());
        when(products.findById(10L)).thenReturn(Optional.of(p));

        assertEquals(HttpStatus.CONFLICT, assertThrows(ApiException.class, () -> service.add(1L, 10L, 1)).status);
    }
}
