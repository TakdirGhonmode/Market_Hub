package com.markethub.order.service;

import com.markethub.cart.entity.Cart;
import com.markethub.cart.entity.CartItem;
import com.markethub.cart.repository.CartItemRepository;
import com.markethub.cart.repository.CartRepository;
import com.markethub.catalog.entity.Inventory;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.catalog.entity.Product;
import com.markethub.catalog.repository.ProductRepository;
import com.markethub.common.exception.ApiException;
import com.markethub.order.dto.OrderViews.OrderView;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.repository.UserRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.order.entity.CustomerOrder;
import com.markethub.order.entity.OrderItem;
import com.markethub.order.entity.SellerOrder;
import com.markethub.order.repository.CustomerOrderRepository;

@Service
@RequiredArgsConstructor
public class CheckoutService {
    private final CartRepository carts;
    private final CartItemRepository cartItems;
    private final InventoryRepository inventory;
    private final CustomerOrderRepository orders;
    private final UserRepository users;
    private final SellerProfileRepository sellers;
    private final ProductRepository products;

    /** All or nothing: any failure rolls back stock, orders, and cart clearing. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderView checkout(Long userId, String address) {
        Cart cart = carts.lockByUserId(userId).orElseThrow(() -> ApiException.bad("Cart is empty"));
        List<CartItem> items = new ArrayList<>(cartItems.findByCartId(cart.getId()));
        if (items.isEmpty()) {
            throw ApiException.bad("Cart is empty");
        }
        // Lock stock rows in deterministic product ID order to prevent deadlocks between checkouts.
        items.sort(Comparator.comparing(i -> i.getProduct().getId()));

        List<OrderSplitter.Line> lines = new ArrayList<>();
        Map<Long, SellerProfile> sellerMap = new LinkedHashMap<>();
        for (CartItem item : items) {
            Long productId = item.getProduct().getId();
            Inventory stock = inventory.lockByProductId(productId)
                    .orElseThrow(() -> ApiException.conflict("Product unavailable"));
            Product p = item.getProduct();
            if (!p.isSellable()) {
                throw ApiException.conflict(p.getName() + " is no longer available");
            }
            if (stock.getQuantity() < item.getQuantity()) {
                throw ApiException.conflict("Insufficient stock for " + p.getName());
            }
            stock.setQuantity(stock.getQuantity() - item.getQuantity());
            sellerMap.putIfAbsent(p.getSeller().getId(), p.getSeller());
            lines.add(new OrderSplitter.Line(productId, p.getSeller().getId(), p.getName(), p.getPrice(), item.getQuantity()));
        }

        CustomerOrder order = new CustomerOrder();
        order.setCustomer(users.getReferenceById(userId));
        order.setShippingAddress(address.trim());
        BigDecimal total = BigDecimal.ZERO;
        for (OrderSplitter.Group group : OrderSplitter.split(lines)) {
            SellerOrder so = new SellerOrder();
            so.setCustomerOrder(order);
            SellerProfile seller = sellerMap.get(group.sellerId());
            so.setSeller(seller != null ? seller : sellers.findById(group.sellerId()).orElseThrow());
            so.setSubtotal(group.subtotal());
            for (OrderSplitter.Line l : group.lines()) {
                OrderItem oi = new OrderItem();
                oi.setSellerOrder(so);
                oi.setProduct(products.getReferenceById(l.productId()));
                oi.setProductName(l.name());
                oi.setUnitPrice(l.unitPrice());
                oi.setQuantity(l.quantity());
                oi.setLineTotal(l.total());
                so.getItems().add(oi);
            }
            total = total.add(group.subtotal());
            order.getSellerOrders().add(so);
        }
        order.setTotal(total);
        orders.save(order);
        cartItems.deleteAll(items);
        return OrderView.of(order);
    }
}
