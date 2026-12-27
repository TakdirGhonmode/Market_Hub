package com.markethub;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "spring.datasource.url=${TEST_DB_URL:jdbc:mysql://localhost:3306/markethub_test}",
        "spring.datasource.username=${TEST_DB_USERNAME:${DB_USERNAME:root}}",
        "spring.datasource.password=${TEST_DB_PASSWORD:${DB_PASSWORD}}",
        "app.jwt.secret=test-only-secret-test-only-secret-123456",
        "app.admin.email=it-admin@markethub.local",
        "app.admin.password=it-admin-password"})
@AutoConfigureMockMvc
class MarketHubFlowIT {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    private final String run = UUID.randomUUID().toString().substring(0, 8);

    record Result(int status, JsonNode body) { }

    private Result call(String method, String url, String token, String body) {
        try {
            var req = request(HttpMethod.valueOf(method), url);
            if (token != null) req.header("Authorization", "Bearer " + token);
            if (body != null) req.contentType("application/json").content(body.replace('\'', '"'));
            var res = mvc.perform(req).andReturn().getResponse();
            String text = res.getContentAsString();
            return new Result(res.getStatus(), text.isBlank() ? json.nullNode() : json.readTree(text));
        } catch (Exception e) {
            throw new AssertionError(e);
        }
    }

    private JsonNode ok(String method, String url, String token, String body) {
        Result r = call(method, url, token, body);
        assertTrue(r.status() < 300, method + " " + url + " -> " + r.status() + " " + r.body());
        return r.body();
    }

    private String login(String email, String password) {
        return ok("POST", "/api/auth/login", null, "{'email':'" + email + "','password':'" + password + "'}").get("token").asText();
    }

    private String register(String who) {
        String email = who + run + "@example.com";
        ok("POST", "/api/auth/register", null, "{'name':'" + who + "','email':'" + email + "','password':'password123'}");
        return login(email, "password123");
    }

    private String seller(String who, String admin) {
        String token = register(who);
        long id = ok("POST", "/api/sellers", token, "{'storeName':'" + who + run + "'}").get("id").asLong();
        ok("PATCH", "/api/admin/sellers/" + id + "?status=APPROVED", admin, null);
        return token;
    }

    private long product(String token, long category, String sku, String price, int stock) {
        return ok("POST", "/api/products", token, "{'categoryId':" + category + ",'sku':'" + sku + run
                + "','name':'" + sku + "','price':" + price + ",'initialStock':" + stock + "}").get("id").asLong();
    }

    private void addToCart(String token, long product, int qty) {
        ok("POST", "/api/cart/items", token, "{'productId':" + product + ",'quantity':" + qty + "}");
    }

    private int stock(String seller, long product) {
        return ok("GET", "/api/inventory/" + product, seller, null).get("quantity").asInt();
    }

    @Test
    void marketplaceFlow() {
        String admin = login("it-admin@markethub.local", "it-admin-password");
        String buyer = register("buyer");
        assertEquals(409, call("POST", "/api/auth/register", null,
                "{'name':'x','email':'buyer" + run + "@example.com','password':'password123'}").status());
        assertEquals(401, call("POST", "/api/auth/login", null,
                "{'email':'buyer" + run + "@example.com','password':'wrong-password'}").status());
        assertEquals(401, call("GET", "/api/cart", null, null).status());
        assertEquals(401, call("GET", "/api/cart", "not-a-jwt", null).status());
        assertEquals(403, call("GET", "/api/admin/users", buyer, null).status());

        String s1 = seller("sellerone", admin);
        String s2 = seller("sellertwo", admin);
        long cat = ok("POST", "/api/categories", admin, "{'name':'cat" + run + "'}").get("id").asLong();
        long a = product(s1, cat, "A", "100.00", 10);
        long b = product(s2, cat, "B", "250.50", 5);
        long c = product(s1, cat, "C", "20.00", 8);
        assertEquals(404, call("PUT", "/api/inventory/" + a, s2, "{'quantity':99}").status());
        assertEquals(409, call("POST", "/api/cart/items", buyer, "{'productId':" + a + ",'quantity':11}").status());

        // Rollback: stock of B vanishes after it is added to the cart
        addToCart(buyer, a, 2);
        addToCart(buyer, b, 1);
        ok("PUT", "/api/inventory/" + b, s2, "{'quantity':0}");
        assertEquals(409, call("POST", "/api/checkout", buyer, "{'shippingAddress':'Nagpur'}").status());
        assertEquals(10, stock(s1, a));
        assertEquals(2, ok("GET", "/api/cart", buyer, null).get("items").size());
        ok("PUT", "/api/inventory/" + b, s2, "{'quantity':5}");

        addToCart(buyer, c, 3);
        JsonNode order = ok("POST", "/api/checkout", buyer, "{'shippingAddress':'Nagpur'}");
        long orderId = order.get("id").asLong();
        assertEquals(2, order.get("sellerOrders").size());
        assertEquals(510.50, order.get("total").asDouble(), 0.001);
        assertEquals(8, stock(s1, a));
        assertEquals(0, ok("GET", "/api/cart", buyer, null).get("items").size());
        assertEquals(1, ok("GET", "/api/orders/seller", s2, null).size());
        assertEquals(404, call("GET", "/api/orders/" + orderId, register("stranger"), null).status());

        long so1 = ok("GET", "/api/orders/seller", s1, null).get(0).get("id").asLong();
        long so2 = ok("GET", "/api/orders/seller", s2, null).get(0).get("id").asLong();
        String dispatch = "{'sellerOrderId':" + so1 + ",'carrier':'BlueDart','trackingNumbers':['T1" + run + "','T2" + run + "']}";
        assertEquals(409, call("POST", "/api/shipments", s1, dispatch).status());
        ok("POST", "/api/payments", buyer, "{'orderId':" + orderId + ",'method':'UPI','success':true}");
        long shipment = ok("POST", "/api/shipments", s1, dispatch).get("id").asLong();
        assertEquals(409, call("POST", "/api/orders/seller-orders/" + so1 + "/cancel", buyer, null).status());
        ok("POST", "/api/orders/seller-orders/" + so2 + "/cancel", buyer, null);
        assertEquals(5, stock(s2, b));
        assertEquals(250.50, ok("GET", "/api/payments/order/" + orderId, buyer, null).get("refundedAmount").asDouble(), 0.001);

        String review = "{'productId':" + a + ",'rating':5,'comment':'Good'}";
        assertEquals(403, call("POST", "/api/reviews", buyer, review).status());
        ok("PATCH", "/api/shipments/" + shipment + "/deliver", s1, null);
        ok("POST", "/api/reviews", buyer, review);
    }

    @Test
    void lastUnitIsSoldOnlyOnce() {
        String admin = login("it-admin@markethub.local", "it-admin-password");
        String s = seller("solo", admin);
        long cat = ok("POST", "/api/categories", admin, "{'name':'last" + run + "'}").get("id").asLong();
        long p = product(s, cat, "LAST", "10.00", 1);
        String one = register("first");
        String two = register("second");
        addToCart(one, p, 1);
        addToCart(two, p, 1);
        List<CompletableFuture<Integer>> calls = List.of(one, two).stream()
                .map(t -> CompletableFuture.supplyAsync(() ->
                        call("POST", "/api/checkout", t, "{'shippingAddress':'Nagpur'}").status()))
                .toList();
        assertEquals(List.of(201, 409), calls.stream().map(CompletableFuture::join).sorted().toList());
        assertEquals(0, stock(s, p));
    }

    @Test
    void categoryCrudProductFilteringAndCartClear() {
        String admin = login("it-admin@markethub.local", "it-admin-password");
        String s = seller("filter", admin);
        String buyer = register("shopper");
        long c1 = ok("POST", "/api/categories", admin, "{'name':'c1" + run + "','description':'d1'}").get("id").asLong();
        long c2 = ok("POST", "/api/categories", admin, "{'name':'c2" + run + "','description':'d2'}").get("id").asLong();

        assertEquals("c1" + run, ok("GET", "/api/categories/" + c1, null, null).get("name").asText());
        assertEquals(409, call("PUT", "/api/categories/" + c2, admin, "{'name':'c1" + run + "','description':'dup'}").status());
        assertEquals(404, call("DELETE", "/api/categories/99999999", admin, null).status());

        long cheap = product(s, c1, "CHEAP", "100.00", 5);
        long pricey = product(s, c1, "PRICEY", "500.00", 5);
        JsonNode filtered = ok("GET", "/api/products?categoryId=" + c1 + "&minPrice=200&maxPrice=600&sortBy=price&direction=desc", null, null);
        assertEquals(1, filtered.get("total").asInt());
        assertEquals(pricey, filtered.get("items").get(0).get("id").asLong());
        assertEquals(400, call("GET", "/api/products?minPrice=500&maxPrice=100", null, null).status());

        ok("PUT", "/api/products/" + cheap, s, "{'categoryId':" + c1 + ",'name':'Cheap Updated','description':'ok','price':120.00}");
        assertEquals(2, ok("GET", "/api/products/mine", s, null).get("items").size());
        assertEquals(401, call("GET", "/api/products/mine", null, null).status());

        addToCart(buyer, cheap, 1);
        assertEquals(0, ok("DELETE", "/api/cart", buyer, null).get("items").size());
    }

    @Test
    void failedPaymentRetryAndSuspendedSellerBlocked() {
        String admin = login("it-admin@markethub.local", "it-admin-password");
        String sToken = register("susp");
        long sellerId = ok("POST", "/api/sellers", sToken, "{'storeName':'susp" + run + "'}").get("id").asLong();
        ok("PATCH", "/api/admin/sellers/" + sellerId + "?status=APPROVED", admin, null);

        long cat = ok("POST", "/api/categories", admin, "{'name':'sc" + run + "'}").get("id").asLong();
        long p = product(sToken, cat, "SP", "50.00", 4);
        String buyer = register("pbuy");
        addToCart(buyer, p, 1);
        long orderId = ok("POST", "/api/checkout", buyer, "{'shippingAddress':'Pune'}").get("id").asLong();
        long soId = ok("GET", "/api/orders/seller", sToken, null).get(0).get("id").asLong();

        assertEquals("FAILED", ok("POST", "/api/payments", buyer, "{'orderId':" + orderId + ",'method':'CARD','success':false}").get("status").asText());
        assertEquals("PAID", ok("POST", "/api/payments", buyer, "{'orderId':" + orderId + ",'method':'UPI','success':true}").get("status").asText());
        assertEquals(409, call("POST", "/api/payments", buyer, "{'orderId':" + orderId + ",'method':'UPI','success':true}").status());

        ok("PATCH", "/api/admin/sellers/" + sellerId + "?status=SUSPENDED", admin, null);
        assertEquals(404, call("POST", "/api/shipments", sToken, "{'sellerOrderId':" + soId + ",'carrier':'BD','trackingNumbers':['S" + run + "']}").status());
        assertEquals(404, call("POST", "/api/orders/seller-orders/" + soId + "/cancel", sToken, null).status());
    }
}
