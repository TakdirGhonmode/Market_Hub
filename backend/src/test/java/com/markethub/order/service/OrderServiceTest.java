package com.markethub.order.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.catalog.entity.Inventory;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.catalog.entity.Product;
import com.markethub.common.exception.ApiException;
import com.markethub.security.service.AppUser;
import com.markethub.user.enums.Role;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.enums.SellerStatus;
import com.markethub.user.entity.User;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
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

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock CustomerOrderRepository orders;
    @Mock SellerOrderRepository sellerOrders;
    @Mock PaymentRepository payments;
    @Mock ShipmentRepository shipments;
    @Mock SellerProfileRepository sellers;
    @Mock InventoryRepository inventory;
    @InjectMocks OrderService service;

    private static AppUser user(long id, Role role) {
        return new AppUser(id, role.name().toLowerCase() + "@test.local", "hash", role, true);
    }

    private SellerOrder sellerOrder(long soId, long orderId, long customerId, long sellerUserId, SellerStatus sellerStatus) {
        User customer = new User();
        customer.setId(customerId);
        CustomerOrder co = new CustomerOrder();
        co.setId(orderId);
        co.setCustomer(customer);
        co.setShippingAddress("Nagpur");

        User sellerUser = new User();
        sellerUser.setId(sellerUserId);
        SellerProfile sp = new SellerProfile();
        sp.setId(50L);
        sp.setUser(sellerUser);
        sp.setStoreName("Store");
        sp.setStatus(sellerStatus);

        SellerOrder so = new SellerOrder();
        so.setId(soId);
        so.setCustomerOrder(co);
        so.setSeller(sp);
        so.setSubtotal(new BigDecimal("100.00"));
        so.setStatus(OrderStatus.PLACED);
        co.getSellerOrders().add(so);
        return so;
    }

    @Test
    void suspendedSellerCannotDispatchOrDeliverOrCancel() {
        SellerOrder so = sellerOrder(11L, 1L, 2L, 3L, SellerStatus.SUSPENDED);
        when(sellerOrders.customerOrderIdOf(11L)).thenReturn(Optional.of(1L));
        when(orders.lockById(1L)).thenReturn(Optional.of(so.getCustomerOrder()));
        when(sellerOrders.findById(11L)).thenReturn(Optional.of(so));

        AppUser seller = user(3L, Role.SELLER);
        assertEquals(HttpStatus.NOT_FOUND,
                assertThrows(ApiException.class, () -> service.dispatch(seller, 11L, "BlueDart", List.of("TRK1"))).status);
        assertEquals(HttpStatus.NOT_FOUND,
                assertThrows(ApiException.class, () -> service.cancel(seller, 11L)).status);

        Shipment sh = new Shipment();
        sh.setId(77L);
        sh.setSellerOrder(so);
        when(shipments.findById(77L)).thenReturn(Optional.of(sh));
        assertEquals(HttpStatus.NOT_FOUND,
                assertThrows(ApiException.class, () -> service.deliver(seller, 77L)).status);
    }

    @Test
    void failedPaymentCanBeRetriedAndDoublePaymentIsRejected() {
        SellerOrder so = sellerOrder(11L, 1L, 2L, 3L, SellerStatus.APPROVED);
        CustomerOrder co = so.getCustomerOrder();
        Payment failed = new Payment();
        failed.setCustomerOrder(co);
        failed.setStatus(PaymentStatus.FAILED);

        when(orders.lockById(1L)).thenReturn(Optional.of(co));
        when(payments.findByCustomerOrderId(1L)).thenReturn(Optional.of(failed));
        when(payments.save(any(Payment.class))).thenAnswer(i -> i.getArgument(0));

        var paidView = service.pay(user(2L, Role.CUSTOMER), 1L, PaymentMethod.UPI, true);
        assertEquals(PaymentStatus.PAID, paidView.status());

        assertEquals(HttpStatus.CONFLICT,
                assertThrows(ApiException.class, () -> service.pay(user(2L, Role.CUSTOMER), 1L, PaymentMethod.CARD, true)).status);
    }

    @Test
    void cancelRestoresStockAndRefundsPaidOrder() {
        SellerOrder so = sellerOrder(11L, 1L, 2L, 3L, SellerStatus.APPROVED);
        Product p = new Product();
        p.setId(9L);
        OrderItem item = new OrderItem();
        item.setProduct(p);
        item.setQuantity(2);
        item.setProductName("Item");
        item.setUnitPrice(new BigDecimal("50.00"));
        item.setLineTotal(new BigDecimal("100.00"));
        so.getItems().add(item);

        Inventory inv = new Inventory();
        inv.setQuantity(3);
        Payment payment = new Payment();
        payment.setAmount(new BigDecimal("100.00"));
        payment.setStatus(PaymentStatus.PAID);

        when(sellerOrders.customerOrderIdOf(11L)).thenReturn(Optional.of(1L));
        when(orders.lockById(1L)).thenReturn(Optional.of(so.getCustomerOrder()));
        when(sellerOrders.findById(11L)).thenReturn(Optional.of(so));
        when(inventory.lockByProductId(9L)).thenReturn(Optional.of(inv));
        when(payments.findByCustomerOrderId(1L)).thenReturn(Optional.of(payment));

        var view = service.cancel(user(2L, Role.CUSTOMER), 11L);
        assertEquals(OrderStatus.CANCELLED, view.status());
        assertEquals(5, inv.getQuantity());
        assertEquals(new BigDecimal("100.00"), payment.getRefundedAmount());
        assertEquals(PaymentStatus.REFUNDED, payment.getStatus());
    }

    @Test
    void dispatchRejectsDuplicateTrackingNumbers() {
        SellerOrder so = sellerOrder(11L, 1L, 2L, 3L, SellerStatus.APPROVED);
        Payment payment = new Payment();
        payment.setStatus(PaymentStatus.PAID);
        when(sellerOrders.customerOrderIdOf(11L)).thenReturn(Optional.of(1L));
        when(orders.lockById(1L)).thenReturn(Optional.of(so.getCustomerOrder()));
        when(sellerOrders.findById(11L)).thenReturn(Optional.of(so));
        when(payments.findByCustomerOrderId(1L)).thenReturn(Optional.of(payment));

        ApiException ex = assertThrows(ApiException.class,
                () -> service.dispatch(user(3L, Role.SELLER), 11L, "BlueDart", List.of("DUP1", " DUP1 ")));
        assertEquals(HttpStatus.BAD_REQUEST, ex.status);
    }
}
