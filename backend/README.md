# MarketHub — Multi-Vendor E-Commerce Backend

A modular monolith backend for a multi-vendor e-commerce marketplace built with **Spring Boot 3.5.6**, **Java 21 target (Java 25 runtime)**, **MySQL 8**, **Flyway**, **Spring Security + JWT**, and **Spring Data JPA**.

---

## Architecture

MarketHub follows a **Modular Monolith** layout under `com.markethub`:

| Package | Responsibility |
|---|---|
| `common` | `BaseEntity`, `ApiException`, `GlobalExceptionHandler` (`ProblemDetail`), `HealthController` |
| `security` | `SecurityConfig`, `JwtService`, `JwtFilter`, `AppUser`, `OpenApiConfig` |
| `user` | Registration, login, profile management, seller application, admin bootstrap & moderation |
| `catalog` | Categories (`CategoryService`), products (`CatalogService`), inventory with pessimistic locking |
| `cart` | Customer cart with stock and sellability validation, including clear cart |
| `order` | Multi-vendor checkout (`OrderSplitter`), customer/seller orders, simulated payments, shipments, cancellations & refunds |
| `review` | Verified-purchase product reviews (`ReviewService`) |

---

## Technology Stack

- **Java**: 21 compilation target (tested on Java 25 runtime)
- **Spring Boot**: 3.5.6 (Web, Data JPA, Security, Validation)
- **Database**: MySQL 8.0+ with Flyway (`V1__init.sql`, 14 domain tables) and Hibernate `ddl-auto: validate`
- **Auth**: Stateless JWT (`jjwt` 0.12.6) + BCrypt password hashing
- **Docs**: Springdoc OpenAPI / Swagger UI (`2.8.9`)
- **Testing**: JUnit 5, Mockito, Spring Boot MockMvc integration tests (`markethub_test`)
- **Build**: Maven 3.9+

---

## Database Design (14 Tables)

`users`, `seller_profiles`, `categories`, `products`, `inventory`, `carts`, `cart_items`, `customer_orders`, `seller_orders`, `order_items`, `payments`, `shipments`, `shipment_packages`, `reviews`

- Flyway owns the schema (`src/main/resources/db/migration/V1__init.sql`).
- Hibernate runs with `ddl-auto: validate` and `open-in-view: false`.
- **Concurrency protection**: Checkout and cancellation lock `customer_orders` / `inventory` rows in deterministic ID order using `PESSIMISTIC_WRITE` (`SELECT ... FOR UPDATE`) under `READ_COMMITTED` isolation to prevent deadlocks and overselling.
- **N+1 prevention**: Uses `@EntityGraph` on single-valued associations and `@BatchSize(size = 50)` on order collections (avoiding `MultipleBagFetchException`).

---

## Prerequisites & Local Setup (Windows PowerShell)

1. Install JDK 21+ (or 25), Maven 3.9+, and MySQL 8.0+.
2. Ensure databases exist (do **not** drop existing databases):

```powershell
Get-Content .\setup.sql | mysql -u root -p
```

3. Copy the environment template and fill in your **local** secrets (never commit `set-env.ps1`):

```powershell
Copy-Item .\set-env.example.ps1 .\set-env.ps1
```

Required environment variables:

| Variable | Description |
|---|---|
| `DB_URL` | e.g. `jdbc:mysql://localhost:3306/markethub` |
| `DB_USERNAME` | MySQL user |
| `DB_PASSWORD` | MySQL password (required, no hardcoded fallback) |
| `JWT_SECRET` | Cryptographically random secret, **>= 32 UTF-8 bytes**, no placeholder prefix |
| `JWT_MINUTES` | Positive token TTL in minutes (default `60`) |
| `ADMIN_EMAIL` | Bootstrap admin email (default `admin@markethub.local`) |
| `ADMIN_PASSWORD` | Bootstrap admin password (`>= 8` chars; leave blank to skip seeding) |
| `PORT` | HTTP server port (default `8080`) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins (default `http://localhost:3000,http://localhost:5173`) |
| `TEST_DB_URL` | Optional integration-test JDBC URL (default `jdbc:mysql://localhost:3306/markethub_test`) |
| `TEST_DB_USERNAME` | Optional integration-test DB user (defaults to `DB_USERNAME`, then `root`) |
| `TEST_DB_PASSWORD` | Optional integration-test DB password (defaults to `DB_PASSWORD`) |

4. Load variables safely in PowerShell 5.1+:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
. .\set-env.ps1
```

---

## Build, Test & Run

```powershell
# Unit tests (*Test.java via Surefire)
mvn -B clean test

# Integration tests (explicitly runs MarketHubFlowIT against markethub_test)
mvn -B test -Dtest=MarketHubFlowIT

# Package verification (runs Surefire unit tests; add -Dtest=MarketHubFlowIT for MySQL IT)
mvn -B clean verify

# Start application
mvn -B spring-boot:run
```

Verify startup in a second PowerShell window:

```powershell
Invoke-RestMethod http://localhost:8080/api/health
# Expected: status = UP, database = UP
```

- **Health**: `http://localhost:8080/api/health`
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`

---

## Key API Overview

| Module | Endpoints | Access |
|---|---|---|
| Health | `GET /api/health` | Public |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| Users & Sellers | `GET/PUT /api/users/me`, `GET /api/sellers/me`, `POST /api/sellers` | Auth / Customer |
| Admin | `GET/PATCH /api/admin/users`, `GET/PATCH /api/admin/sellers`, `GET /api/admin/orders` | Admin |
| Categories | `GET /api/categories`, `GET /api/categories/{id}`, `POST/PUT/DELETE /api/categories/**` | Public / Admin |
| Products | `GET /api/products` (`q`, `categoryId`, `minPrice`, `maxPrice`, `sortBy`, `direction`, `page`, `size`), `GET /api/products/{id}`, `GET /api/products/mine`, `POST/PUT/DELETE /api/products/**` | Public / Approved Seller |
| Inventory | `GET/PUT /api/inventory/{productId}` | Approved Seller |
| Cart | `GET /api/cart`, `POST /api/cart/items`, `PUT/DELETE /api/cart/items/{productId}`, `DELETE /api/cart` | Customer |
| Checkout & Orders | `POST /api/checkout`, `GET /api/orders`, `GET /api/orders/{id}`, `GET /api/orders/seller`, `POST /api/orders/seller-orders/{id}/cancel` | Customer / Approved Seller / Admin |
| Payments | `POST /api/payments`, `GET /api/payments/order/{orderId}` | Customer / Owner or Admin |
| Shipments | `POST /api/shipments`, `PATCH /api/shipments/{id}/deliver`, `GET /api/shipments/seller-order/{id}` | Approved Seller / Customer / Admin |
| Reviews | `GET /api/reviews/product/{productId}`, `POST /api/reviews`, `PUT/DELETE /api/reviews/{id}` | Public / Customer / Admin |

---

## Business & Security Rules

- **Strict role separation**: Approving a seller upgrades `CUSTOMER` to `SELLER`, preventing sellers from buying/reviewing through seller accounts.
- **Suspended seller protection**: Suspended sellers are blocked from product/inventory mutations **and** order dispatch, delivery, cancellation, and shipment access.
- **IDOR protection**: Another seller's product or another customer's order is returned as `404 Not Found` so resource existence is never leaked.
- **Consistent errors**: Both MVC exceptions and Spring Security 401/403 responses return RFC 9457 `ProblemDetail` JSON without leaking SQL or stack traces.
- **Payment simulation**: `success: false` records `FAILED` and allows retry; `PAID` orders cannot be double-paid.
- **Cancellation**: Per seller order, only while `PLACED`; restores stock under lock and accumulates refunds on paid orders.
- **Verified reviews**: Requires a `DELIVERED` order item for that customer and product.

---

## Postman Collection

Import `MarketHub.postman_collection.json` (13 organized folders with auto-captured JWT & ID variables). Set `adminPassword` in the collection variables locally before running against a fresh database. Never store real credentials in the exported JSON.

---

## Known v1 Limits

- Unpaid orders hold reserved stock until cancelled (no background expiry job yet).
- Order, user, and seller list endpoints are not yet paginated.
- No login rate limiting or refresh-token rotation yet.
