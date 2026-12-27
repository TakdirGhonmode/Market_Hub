package com.markethub.order.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import com.markethub.order.entity.CustomerOrder;
import com.markethub.order.entity.Payment;
import com.markethub.order.entity.SellerOrder;
import com.markethub.order.entity.Shipment;
import com.markethub.order.enums.OrderStatus;
import com.markethub.order.enums.PaymentMethod;
import com.markethub.order.enums.PaymentStatus;

public final class OrderViews {
    private OrderViews() { }

    public record ItemView(Long productId, String productName, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) { }

    public record SellerOrderView(
            Long id,
            Long orderId,
            Long sellerId,
            String storeName,
            OrderStatus status,
            BigDecimal subtotal,
            String shippingAddress,
            List<ItemView> items) {
        public static SellerOrderView of(SellerOrder s) {
            return new SellerOrderView(
                    s.getId(),
                    s.getCustomerOrder().getId(),
                    s.getSeller().getId(),
                    s.getSeller().getStoreName(),
                    s.getStatus(),
                    s.getSubtotal(),
                    s.getCustomerOrder().getShippingAddress(),
                    s.getItems().stream()
                            .map(i -> new ItemView(
                                    i.getProduct().getId(),
                                    i.getProductName(),
                                    i.getUnitPrice(),
                                    i.getQuantity(),
                                    i.getLineTotal()))
                            .toList());
        }
    }

    public record OrderView(
            Long id,
            BigDecimal total,
            String shippingAddress,
            LocalDateTime createdAt,
            List<SellerOrderView> sellerOrders) {
        public static OrderView of(CustomerOrder o) {
            return new OrderView(
                    o.getId(),
                    o.getTotal(),
                    o.getShippingAddress(),
                    o.getCreatedAt(),
                    o.getSellerOrders().stream().map(SellerOrderView::of).toList());
        }
    }

    public record PaymentView(
            Long id,
            Long orderId,
            BigDecimal amount,
            BigDecimal refundedAmount,
            PaymentMethod method,
            PaymentStatus status,
            String reference) {
        public static PaymentView of(Payment p) {
            return new PaymentView(
                    p.getId(),
                    p.getCustomerOrder().getId(),
                    p.getAmount(),
                    p.getRefundedAmount(),
                    p.getMethod(),
                    p.getStatus(),
                    p.getReference());
        }
    }

    public record ShipmentView(
            Long id,
            Long sellerOrderId,
            String carrier,
            List<String> trackingNumbers,
            OrderStatus status,
            LocalDateTime deliveredAt) {
        public static ShipmentView of(Shipment s) {
            return new ShipmentView(
                    s.getId(),
                    s.getSellerOrder().getId(),
                    s.getCarrier(),
                    List.copyOf(s.getTrackingNumbers()),
                    s.getStatus(),
                    s.getDeliveredAt());
        }
    }
}
