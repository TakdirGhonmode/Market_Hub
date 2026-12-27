# Progress (27 Dec 2026)
## Verified
- V1__init.sql applies on MySQL 8.0.46: 14 tables; duplicate email, bad foreign key and negative stock rejected.
- Java sources under src/main parse without syntax errors (javac).
- OrderSplitterTest: see bottom of this file.
## Written, NOT verified
- All modules: auth/JWT, users, sellers, admin, categories, products, inventory, cart, checkout, orders,
  payments, shipments, reviews, Swagger config.
- AuthServiceTest, MarketHubFlowIT, Postman collection.
## Not done
- Compilation, application startup, Hibernate schema validation, any HTTP test.
  Reason: Maven Central was blocked in the build environment.
## Tables
users, seller_profiles, categories, products, inventory, carts, cart_items, customer_orders, seller_orders,
order_items, payments, shipments, reviews, shipment_packages (supports multiple packages per dispatch)
## APIs
/api/health, auth, users, sellers, categories, products, inventory, cart, checkout, orders, payments, shipments, reviews, admin
## Environment and restart
DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET (32+ chars), ADMIN_EMAIL, ADMIN_PASSWORD. Commands: README.md
## Next task
Run `mvn clean test`, fix compile errors, then run MarketHubFlowIT.

OrderSplitterTest: 2/2 passed (standalone JUnit run). No other tests were run.

## Second session (27 Dec 2026)
- `mvn -B clean compile` and `mvn -B test`: FAILED before compiling. Parent POM 3.5.6 not downloadable
  (Unknown host repo.maven.apache.org). No Maven cache or Spring Boot artifacts available offline.
- Changed: pom.xml (Lombok on annotationProcessorPaths, needed if built with JDK 23+; unverified),
  Postman (status assertions and 6 negative checks, not run), added verify.ps1 (not run), README.
- No Java source changed. Compile, startup and all API checks are still NOT verified.
- Next: run verify.ps1 on a machine with internet access and fix from verify.log.

## Third session (27 Dec 2026) — Verified on Windows 11, Java 25.0.2, Maven 3.9.16, MySQL 8.0.46
- Located actual project at `C:\Users\HP\Videos\markethub1` (earlier workspace path `C:\Users\HP\Videos\markethub` did not exist; `C:\Users\HP\Videos\market-hub` is a separate empty Spring Boot 4.2.1 starter).
- Fixed `reference to Query is ambiguous` in 6 repositories by replacing wildcard `import jakarta.persistence.*;` with `import jakarta.persistence.LockModeType;` (where used) or removing it (where unused):
  - `src/main/java/com/markethub/catalog/InventoryRepository.java`
  - `src/main/java/com/markethub/catalog/ProductRepository.java`
  - `src/main/java/com/markethub/cart/CartRepository.java`
  - `src/main/java/com/markethub/order/CustomerOrderRepository.java`
  - `src/main/java/com/markethub/order/SellerOrderRepository.java`
  - `src/main/java/com/markethub/order/OrderItemRepository.java`
- `mvn -B clean test`: **BUILD SUCCESS** (59 main + 3 test files compiled with `release 21`; `OrderSplitterTest` 2/2, `AuthServiceTest` 2/2; total 4 run, 0 failures, 0 errors, 0 skipped).
- MySQL 8.0.46 service `MySQL80` is running. Created missing databases `markethub` and `markethub_test` (`CREATE DATABASE IF NOT EXISTS`, utf8mb4).
- `mvn -B test -Dtest=MarketHubFlowIT`: **BUILD SUCCESS** (2/2 passed: `marketplaceFlow`, `lastUnitIsSoldOnlyOnce`; Flyway migrated `markethub_test` to v1 with 14 domain tables + `flyway_schema_history`; Hibernate `ddl-auto: validate` passed).
- Live startup (`mvn -B spring-boot:run`, ephemeral in-memory `JWT_SECRET`, blank `ADMIN_PASSWORD` so no placeholder admin was seeded): started on port 8080 in 7.261s; Flyway migrated `markethub` to v1 (14 domain tables + `flyway_schema_history`); Hibernate `ddl-auto: validate` passed. Server stopped cleanly after checks.
- Live HTTP checks passed: `GET /api/health` (200 `{"status":"UP","database":"UP"}`), `GET /api/categories` (200), `GET /api/products` (200), `GET /v3/api-docs` (200), `GET /swagger-ui/index.html` (200), `GET /api/cart` without token (401), `GET /api/cart` with bad JWT (401), `GET /api/admin/users` without token (401).
- Remaining items before real use:
  - Reopen Antigravity workspace at `C:\Users\HP\Videos\markethub1`.
  - Replace placeholder `JWT_SECRET` (32+ random chars) and `ADMIN_PASSWORD` in `set-env.ps1`.
  - Remove hardcoded default DB password fallback from `src/main/resources/application.yml` and `set-env.example.ps1` before committing to Git.
  - Optional cleanup: replace deprecated no-arg `new DaoAuthenticationProvider()` in `SecurityConfig.java`.
  - Run `MarketHub.postman_collection.json` once against a fresh database with real `ADMIN_PASSWORD`.

## Fourth session (27 Dec 2026) — Code Audit & Hardening (Pending Maven Execution)
NOTE: Terminal commands in this Antigravity session were bound to non-existent `c:\Users\HP\Videos\markethub`, so all edits below were written cleanly to `C:\Users\HP\Videos\markethub1` and await local/fresh-session Maven verification.

### Implemented
- **Security & Config**:
  - `JwtService.java`: added `minutes > 0` startup validation (all secret rules kept strict).
  - `AdminBootstrap.java`: trims password consistently before `< 8` length check.
  - `SecurityConfig.java`: JSON `ProblemDetail` for 401/403, configurable CORS (`app.cors.allowed-origins`), explicit `GET /api/products/mine` (`hasRole('SELLER')`) before `/api/products/*`, permitted `GET /api/categories/*`.
  - `OrderService.java`: `ownsAsSeller()` now requires `SellerStatus.APPROVED` (blocks suspended sellers from dispatch, deliver, cancel, and shipment view); removed duplicate `shipments.findById`; rejects blank/duplicate tracking numbers.
  - `OrderController.java`: tightened `POST /api/payments` to `hasRole('CUSTOMER')`.
- **APIs & Service Layer**:
  - Added `CategoryService.java` + `CategoryRepository.existsByNameIgnoreCaseAndIdNot`; thin `CategoryController` with `GET /api/categories/{id}`, duplicate-name check on update, and 404 on delete of missing ID.
  - `CatalogService.java` + `ProductController.java` + `ProductRepository.java`: added `minPrice`/`maxPrice` filtering, allow-listed `sortBy`/`direction`, dedicated `ProductUpdateRequest` (preserves `active` when null), and `GET /api/products/mine`.
  - `CartService.java` + `CartController.java` + `CartItemRepository.java`: added `DELETE /api/cart` (`clear()`).
  - `CheckoutService.java`: removed redundant `sellers.findById()` and trimmed `shippingAddress`.
  - Added `ReviewService.java` with dedicated `ReviewUpdateRequest`; thin `ReviewController`.
- **Exception Handling & Health**:
  - `GlobalExceptionHandler.java`: added `ConstraintViolationException`, `MethodArgumentTypeMismatchException`, `CannotAcquireLockException`, safe generic 500 handler (`@Slf4j`), `title` and `timestamp` on `ProblemDetail`.
  - `HealthController.java`: returns HTTP 503 `{"status":"DOWN","database":"DOWN"}` on DB failure.
- **N+1 Query Optimizations (no schema changes)**:
  - `@EntityGraph` on `ProductRepository`, `CartItemRepository`, `SellerOrderRepository`, `ReviewRepository`, `SellerProfileRepository`.
  - `@BatchSize(size = 50)` on `CustomerOrder.sellerOrders` and `SellerOrder.items`.
- **Tests Written (not yet executed in this session)**:
  - `JwtServiceTest`, `AdminBootstrapTest`, `UserServiceTest`, `CategoryServiceTest`, `CatalogServiceTest`, `CartServiceTest`, `OrderServiceTest`, `ReviewServiceTest`.
  - Extended `MarketHubFlowIT` with `categoryCrudProductFilteringAndCartClear` and `failedPaymentRetryAndSuspendedSellerBlocked`.
- **Swagger, Postman & Docs**:
  - Removed global security requirement in `OpenApiConfig.java`; added `@Tag`, `@Operation`, and scoped `@SecurityRequirement` annotations.
  - Reorganized `MarketHub.postman_collection.json` into 13 folders with reusable variables and auto-captured JWTs (no hardcoded secrets).
  - Updated `README.md` with accurate architecture, env vars, API table, rules, and known limits.

### Pending Verification
- Safe masked check of `set-env.ps1` (rotate any previously exposed `JWT_SECRET` / `DB_PASSWORD`).
- Run `mvn -B clean test`, `mvn -B test -Dtest=MarketHubFlowIT`, start `mvn -B spring-boot:run`, and verify `GET http://localhost:8080/api/health`.
- Manual Postman run across the 13 folders.

## Fifth session (27 Dec 2026) — Compilation Fix, Unit Test Pass & IT DB Diagnosis
### Verified by User
- Fixed 4 repository import errors:
  - `SellerProfileRepository.java`: added `java.util.List` and `java.util.Optional` imports.
  - `CartItemRepository.java` and `ReviewRepository.java`: explicit `org.springframework.data.jpa.repository.EntityGraph` import to resolve ambiguity with `jakarta.persistence.*`.
- `mvn -B -DskipTests compile`: **BUILD SUCCESS**.
- `mvn -B clean test`: **30 tests passed, 0 failures, 0 errors**.

### Current Blocker
- `mvn -B test -Dtest=MarketHubFlowIT` failed with `Access denied for user 'root'@'localhost' (using password: YES)` connecting to `jdbc:mysql://localhost:3306/markethub_test`.
- Root cause: `DB_PASSWORD` supplied to the Maven process does not match MySQL `'root'@'localhost'` (placeholder, stale shell/Windows env var, typo, or dedicated MySQL user `'markethub'@'localhost'` from `setup.sql` intended instead).

### Additional Quality Improvements Applied (re-run compile + tests)
- `MarketHubFlowIT.java`: supports optional `TEST_DB_USERNAME` and `TEST_DB_PASSWORD` (falling back to `DB_USERNAME`/`DB_PASSWORD`) while keeping strict isolation on `markethub_test`.
- `CatalogService.java`: guarded `sortBy` against `null` before `ALLOWED_SORT_FIELDS.contains(sortBy)`.
- `OrderService.java`: added `@Transactional(readOnly = true)` on read methods, sorted `all()` descending by `id`, and replaced raw `orElseThrow()` in `cancel()` with `ApiException.notFound("Inventory")`.
- `GlobalExceptionHandler.java`: logs exception class name on data integrity/locking conflict without exposing SQL.
- Added unit tests `HealthControllerTest` (2 tests) and `GlobalExceptionHandlerTest` (2 tests).
- Updated `README.md` with `TEST_DB_*` variables and Surefire vs explicit IT execution note.

### Remaining Verification
- Fix local `DB_PASSWORD` (or `TEST_DB_USERNAME`/`TEST_DB_PASSWORD`) in `set-env.ps1` without exposing credentials.
- Re-run `mvn -B -DskipTests compile`, `mvn -B clean test` (expects **34** unit tests), `mvn -B test -Dtest=MarketHubFlowIT` (expects **4** IT tests), and `mvn -B clean verify`.
- Start `mvn -B spring-boot:run`, verify `GET http://localhost:8080/api/health`, Swagger UI, and run `MarketHub.postman_collection.json`.

## Sixth session (27 Dec 2026) — Full Import Cleanup & Formatting Pass
- Removed all 22 copy-pasted wildcard imports from every original Java file across `src/main/java` (all 61 main files now have exact, explicit, minimal imports and consistent formatting; permanently eliminates `Query` / `EntityGraph` ambiguity).
- Removed unused `io.swagger.v3.oas.annotations.security.*` import from `OpenApiConfig.java`.
- Added `@Transactional(readOnly = true)` to read methods in `UserService` (`get`, `all`, `mySeller`, `allSellers`) and `CatalogService.stock`.
- Confirmed zero dead/unused Java classes and zero unused Maven dependencies in `pom.xml`.
- Confirmed `ApplicationContext failure threshold (1) exceeded` in `MarketHubFlowIT` is a cascade from the **first** test failing to load Spring's context (previously `Access denied for user 'root'@'localhost' (using password: YES)` on `markethub_test`).
- **Pending local verification** (terminal in this session is still bound to non-existent `c:\Users\HP\Videos\markethub`): re-run `mvn -B clean compile`, `mvn -B clean test` (expects **34** unit tests), `mvn -B test -Dtest=MarketHubFlowIT` (expects **4** IT tests after fixing MySQL credentials), `mvn -B clean verify`, and `mvn -B spring-boot:run`.

## Seventh session (27 Dec 2026) — AdminBootstrap Verification & Hardening
- Verified `AdminBootstrap.java` loads `ADMIN_EMAIL` / `ADMIN_PASSWORD` from env, encodes with BCrypt (`PasswordEncoder`), skips seeding when blank, avoids duplicates via `users.existsByEmail(email)`, and rejects short/placeholder values.
- Hardened placeholder check in `AdminBootstrap.java` to also reject `REPLACE-` / `CHANGE-` (e.g., `change-me-admin`) with an actionable error message, and added a corresponding assertion in `AdminBootstrapTest.java`.
- Verified `application.yml` has zero hardcoded `DB_PASSWORD`, `JWT_SECRET`, or `ADMIN_PASSWORD` values, and `.gitignore` excludes `set-env.ps1` and `.env`.
- Note: Maven execution in this session remains blocked by the wrong terminal binding (`c:\Users\HP\Videos\markethub`); local verification of `mvn -B clean test`, `MarketHubFlowIT`, `/api/health`, and admin `POST /api/auth/login` is still required.
