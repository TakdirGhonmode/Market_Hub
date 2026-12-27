package com.markethub.order.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

class OrderSplitterTest {
    private static OrderSplitter.Line line(long product, long seller, String price, int qty) {
        return new OrderSplitter.Line(product, seller, "P" + product, new BigDecimal(price), qty);
    }

    @Test
    void groupsThreeItemsIntoTwoSellerOrders() {
        var groups = OrderSplitter.split(List.of(line(1, 1, "100.50", 2), line(2, 2, "40.00", 1), line(3, 1, "9.99", 3)));
        assertEquals(2, groups.size());
        assertEquals(2, groups.get(0).lines().size());
        assertEquals(new BigDecimal("230.97"), groups.get(0).subtotal());
        assertEquals(new BigDecimal("40.00"), groups.get(1).subtotal());
    }

    @Test
    void emptyInputGivesNoGroups() {
        assertEquals(0, OrderSplitter.split(List.of()).size());
    }
}
