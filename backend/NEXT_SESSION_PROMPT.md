Continue the MarketHub backend at `C:\Users\HP\Videos\markethub1` (Spring Boot 3.5.6, Java 21 target / JDK 25.0.2 runtime, Maven 3.9.16, MySQL 8.0.46, package `com.markethub`).

Current verified state (read PROGRESS.md):
- The 6 `Query` import ambiguities are fixed.
- `mvn -B clean test` passes (4/4 unit tests).
- `mvn -B test -Dtest=MarketHubFlowIT` passes (2/2 integration tests against `markethub_test`, Flyway v1 + Hibernate `ddl-auto: validate`).
- `mvn -B spring-boot:run` starts cleanly on port 8080 against `markethub` (14 domain tables + `flyway_schema_history`). `/api/health`, `/api/products`, `/api/categories`, `/v3/api-docs`, `/swagger-ui/index.html`, and 401 checks all passed.

Next tasks:
1) Reopen workspace at `C:\Users\HP\Videos\markethub1`.
2) Ensure `set-env.ps1` has real `JWT_SECRET` (32+ random chars) and `ADMIN_PASSWORD` (no placeholders).
3) Remove hardcoded default DB password from `src/main/resources/application.yml` and `set-env.example.ps1` before committing to Git.
4) Optional: update deprecated `new DaoAuthenticationProvider()` in `SecurityConfig.java` to `new DaoAuthenticationProvider(uds)`.
5) Start the app with `. .\set-env.ps1; mvn spring-boot:run` and run `MarketHub.postman_collection.json` end-to-end against a fresh DB, plus do a final backend audit before frontend work.
