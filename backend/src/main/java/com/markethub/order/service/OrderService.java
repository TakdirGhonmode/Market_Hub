package com.markethub.order.service;

import com.markethub.catalog.entity.Inventory;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.common.exception.ApiException;
import com.markethub.order.dto.OrderViews.OrderView;
import com.markethub.order.dto.OrderViews.PaymentView;
import com.markethub.order.dto.OrderViews.SellerOrderView;
import com.markethub.order.dto.OrderViews.ShipmentView;
import com.markethub.security.service.AppUser;
import com.markethub.user.enums.Role;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.enums.SellerStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.order.entity.CustomerOrder;
import com.markethub.order.entity.OrderItem;
import com.markethub.order.entity.Payment;
import com.markethub.order.entity.SellerOrder;
import com.markethub.order.entity.Shipment;
import com.markethub.order.enums.OrderStatus;
import com.markethub.order.enums.PaymentMethod;
import com.markethub.order.enums.PaymentStatus;
import com.markethub.order.repository.CustomerOrderRepository;
import com.markethub.order.repository.PaymentRepository;
import com.markethub.order.repository.SellerOrderRepository;
import com.markethub.order.repository.ShipmentRepository;

@Service
@RequiredArgsConstructor
@Transactional(isolation = Isolation.READ_COMMITTED)
public class OrderService {
    private final CustomerOrderRepository orders;
    private final SellerOrderRepository sellerOrders;
    private final PaymentRepository payments;
    private final ShipmentRepository shipments;
    private final SellerProfileRepository sellers;
    private final InventoryRepository inventory;

    @Transactional(readOnly = true)
    public List<OrderView> mine(Long userId) {
        return orders.findByCustomerIdOrderByIdDesc(userId).stream().map(OrderView::of).toList();
    }

    @Transactional(readOnly = true)
    public OrderView one(AppUser me, Long id) {
        CustomerOrder o = orders.findById(id).orElseThrow(() -> ApiException.notFound("Order"));
        requireCustomerOrAdmin(me, o);
        return OrderView.of(o);
    }

    @Transactional(readOnly = true)
    public List<OrderView> all() {
        return orders.findAll(Sort.by(Sort.Direction.DESC, "id")).stream().map(OrderView::of).toList();
    }

    @Transactional(readOnly = true)
    public List<SellerOrderView> forSeller(Long userId) {
        Long sellerId = sellers.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Seller profile"))
                .getId();
        return sellerOrders.findBySellerIdOrderByIdDesc(sellerId).stream().map(SellerOrderView::of).toList();
    }

    public SellerOrderView cancel(AppUser me, Long sellerOrderId) {
        SellerOrder so = lockedSellerOrder(sellerOrderId);
        boolean allowed = me.role() == Role.ADMIN
                || so.getCustomerOrder().getCustomer().getId().equals(me.id())
                || ownsAsSeller(me, so);
        if (!allowed) {
            throw ApiException.notFound("Seller order");
        }
        if (so.getStatus() != OrderStatus.PLACED) {
            throw ApiException.conflict("Only placed orders can be cancelled");
        }
        so.getItems().stream()
                .sorted(Comparator.comparing((OrderItem i) -> i.getProduct().getId()))
                .forEach(i -> {
                    Inventory stock = inventory.lockByProductId(i.getProduct().getId())
                            .orElseThrow(() -> ApiException.notFound("Inventory"));
                    stock.setQuantity(stock.getQuantity() + i.getQuantity());
                });
        so.setStatus(OrderStatus.CANCELLED);
        payments.findByCustomerOrderId(so.getCustomerOrder().getId())
                .filter(p -> p.getStatus() == PaymentStatus.PAID)
                .ifPresent(p -> {
                    p.setRefundedAmount(p.getRefundedAmount().add(so.getSubtotal()));
                    if (p.getRefundedAmount().compareTo(p.getAmount()) >= 0) {
                        p.setStatus(PaymentStatus.REFUNDED);
                    }
                });
        return SellerOrderView.of(so);
    }

    public PaymentView pay(AppUser me, Long orderId, PaymentMethod method, boolean success) {
        CustomerOrder o = orders.lockById(orderId)
                .filter(x -> x.getCustomer().getId().equals(me.id()))
                .orElseThrow(() -> ApiException.notFound("Order"));
        Payment p = payments.findByCustomerOrderId(orderId).orElseGet(Payment::new);
        if (p.getStatus() == PaymentStatus.PAID || p.getStatus() == PaymentStatus.REFUNDED) {
            throw ApiException.conflict("Order is already paid");
        }
        BigDecimal due = o.getSellerOrders().stream()
                .filter(s -> s.getStatus() != OrderStatus.CANCELLED)
                .map(SellerOrder::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (due.signum() == 0) {
            throw ApiException.conflict("Order is cancelled");
        }
        p.setCustomerOrder(o);
        p.setAmount(due);
        p.setMethod(method);
        p.setStatus(success ? PaymentStatus.PAID : PaymentStatus.FAILED);
        p.setReference("SIM-" + UUID.randomUUID());
        return PaymentView.of(payments.save(p));
    }

    @Transactional(readOnly = true)
    public PaymentView payment(AppUser me, Long orderId) {
        CustomerOrder o = orders.findById(orderId).orElseThrow(() -> ApiException.notFound("Order"));
        requireCustomerOrAdmin(me, o);
        return PaymentView.of(payments.findByCustomerOrderId(orderId)
                .orElseThrow(() -> ApiException.notFound("Payment")));
    }

    public ShipmentView dispatch(AppUser me, Long sellerOrderId, String carrier, List<String> tracking) {
        SellerOrder so = lockedSellerOrder(sellerOrderId);
        if (!ownsAsSeller(me, so)) {
            throw ApiException.notFound("Seller order");
        }
        if (so.getStatus() != OrderStatus.PLACED) {
            throw ApiException.conflict("Seller order cannot be dispatched");
        }
        payments.findByCustomerOrderId(so.getCustomerOrder().getId())
                .filter(p -> p.getStatus() == PaymentStatus.PAID)
                .orElseThrow(() -> ApiException.conflict("Order is not paid"));
        Set<String> normalized = new LinkedHashSet<>();
        for (String t : tracking) {
            String trimmed = t == null ? "" : t.trim();
            if (trimmed.isEmpty()) {
                throw ApiException.bad("Tracking number must not be blank");
            }
            if (!normalized.add(trimmed)) {
                throw ApiException.bad("Duplicate tracking number in request: " + trimmed);
            }
        }
        Shipment s = new Shipment();
        s.setSellerOrder(so);
        s.setCarrier(carrier.trim());
        s.getTrackingNumbers().addAll(normalized);
        so.setStatus(OrderStatus.DISPATCHED);
        return ShipmentView.of(shipments.saveAndFlush(s));
    }

    public ShipmentView deliver(AppUser me, Long shipmentId) {
        Shipment s = shipments.findById(shipmentId).orElseThrow(() -> ApiException.notFound("Shipment"));
        SellerOrder so = lockedSellerOrder(s.getSellerOrder().getId());
        if (me.role() != Role.ADMIN && !ownsAsSeller(me, so)) {
            throw ApiException.notFound("Shipment");
        }
        if (so.getStatus() != OrderStatus.DISPATCHED) {
            throw ApiException.conflict("Shipment is not in transit");
        }
        s.setStatus(OrderStatus.DELIVERED);
        s.setDeliveredAt(LocalDateTime.now());
        so.setStatus(OrderStatus.DELIVERED);
        return ShipmentView.of(s);
    }

    @Transactional(readOnly = true)
    public ShipmentView shipment(AppUser me, Long sellerOrderId) {
        SellerOrder so = sellerOrders.findById(sellerOrderId)
                .orElseThrow(() -> ApiException.notFound("Seller order"));
        if (me.role() != Role.ADMIN
                && !so.getCustomerOrder().getCustomer().getId().equals(me.id())
                && !ownsAsSeller(me, so)) {
            throw ApiException.notFound("Seller order");
        }
        return ShipmentView.of(shipments.findBySellerOrderId(sellerOrderId)
                .orElseThrow(() -> ApiException.notFound("Shipment")));
    }

    /** Every state change locks the parent order first so pay, cancel, dispatch, and deliver are serialized. */
    private SellerOrder lockedSellerOrder(Long id) {
        Long orderId = sellerOrders.customerOrderIdOf(id)
                .orElseThrow(() -> ApiException.notFound("Seller order"));
        orders.lockById(orderId).orElseThrow();
        return sellerOrders.findById(id).orElseThrow();
    }

    private boolean ownsAsSeller(AppUser me, SellerOrder so) {
        return me.role() == Role.SELLER
                && so.getSeller().getStatus() == SellerStatus.APPROVED
                && so.getSeller().getUser().getId().equals(me.id());
    }

    private void requireCustomerOrAdmin(AppUser me, CustomerOrder o) {
        if (me.role() != Role.ADMIN && !o.getCustomer().getId().equals(me.id())) {
            throw ApiException.notFound("Order");
        }
    }
}
