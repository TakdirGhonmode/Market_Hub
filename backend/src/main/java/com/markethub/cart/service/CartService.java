package com.markethub.cart.service;

import com.markethub.catalog.entity.Inventory;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.catalog.entity.Product;
import com.markethub.catalog.repository.ProductRepository;
import com.markethub.common.exception.ApiException;
import com.markethub.user.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.cart.entity.Cart;
import com.markethub.cart.entity.CartItem;
import com.markethub.cart.repository.CartItemRepository;
import com.markethub.cart.repository.CartRepository;

@Service
@RequiredArgsConstructor
@Transactional(isolation = Isolation.READ_COMMITTED)
public class CartService {
    private final CartRepository carts;
    private final CartItemRepository items;
    private final ProductRepository products;
    private final InventoryRepository inventory;
    private final UserRepository users;

    public record Line(Long productId, String name, BigDecimal unitPrice, int quantity, BigDecimal lineTotal, boolean available) { }

    public record CartView(List<Line> items, BigDecimal total) { }

    public CartView view(Long userId) {
        return render(cart(userId));
    }

    public CartView add(Long userId, Long productId, int quantity) {
        Cart c = cart(userId);
        CartItem item = items.findByCartIdAndProductId(c.getId(), productId).orElseGet(() -> {
            CartItem n = new CartItem();
            n.setCart(c);
            n.setProduct(product(productId));
            return n;
        });
        save(item, productId, (long) item.getQuantity() + quantity);
        return render(c);
    }

    public CartView update(Long userId, Long productId, int quantity) {
        Cart c = cart(userId);
        CartItem item = items.findByCartIdAndProductId(c.getId(), productId)
                .orElseThrow(() -> ApiException.notFound("Cart item"));
        save(item, productId, quantity);
        return render(c);
    }

    public CartView remove(Long userId, Long productId) {
        Cart c = cart(userId);
        items.findByCartIdAndProductId(c.getId(), productId).ifPresent(items::delete);
        items.flush();
        return render(c);
    }

    public CartView clear(Long userId) {
        Cart c = cart(userId);
        items.deleteByCartId(c.getId());
        items.flush();
        return new CartView(List.of(), BigDecimal.ZERO);
    }

    private void save(CartItem item, Long productId, long quantity) {
        if (!product(productId).isSellable()) {
            throw ApiException.conflict("Product is not available");
        }
        int stock = inventory.findByProductId(productId).map(Inventory::getQuantity).orElse(0);
        if (quantity > stock) {
            throw ApiException.conflict("Only " + stock + " in stock");
        }
        item.setQuantity((int) quantity);
        items.saveAndFlush(item);
    }

    private Product product(Long id) {
        return products.findById(id).orElseThrow(() -> ApiException.notFound("Product"));
    }

    private Cart cart(Long userId) {
        return carts.lockByUserId(userId).orElseGet(() -> {
            Cart c = new Cart();
            c.setUser(users.getReferenceById(userId));
            return carts.saveAndFlush(c);
        });
    }

    private CartView render(Cart c) {
        List<Line> lines = items.findByCartId(c.getId()).stream().map(i -> {
            Product p = i.getProduct();
            return new Line(p.getId(), p.getName(), p.getPrice(), i.getQuantity(),
                    p.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())), p.isSellable());
        }).toList();
        return new CartView(lines, lines.stream().map(Line::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add));
    }
}
