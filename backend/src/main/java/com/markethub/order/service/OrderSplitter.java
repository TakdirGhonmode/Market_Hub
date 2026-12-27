package com.markethub.order.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Pure grouping and totals logic, with no framework dependencies. */
public final class OrderSplitter {
    private OrderSplitter() { }

    public record Line(Long productId, Long sellerId, String name, BigDecimal unitPrice, int quantity) {
        public BigDecimal total() { return unitPrice.multiply(BigDecimal.valueOf(quantity)); }
    }
    public record Group(Long sellerId, List<Line> lines) {
        public BigDecimal subtotal() { return lines.stream().map(Line::total).reduce(BigDecimal.ZERO, BigDecimal::add); }
    }

    public static List<Group> split(List<Line> lines) {
        Map<Long, Group> groups = new LinkedHashMap<>();
        for (Line l : lines) {
            groups.computeIfAbsent(l.sellerId(), id -> new Group(id, new ArrayList<>())).lines().add(l);
        }
        return List.copyOf(groups.values());
    }
}
