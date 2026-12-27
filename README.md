# MarketHub — Multi-Vendor E-Commerce Platform

A full-stack multi-vendor e-commerce marketplace featuring a **Spring Boot 3.5.6** modular monolith backend and a **React 19 + TypeScript + Vite + Tailwind CSS v4** frontend.

## Repository Structure

| Folder | Description | Stack |
|---|---|---|
| [`backend/`](backend/) | Modular monolith REST API (auth/JWT, users, sellers, admin, categories, products, inventory, cart, checkout, orders, payments, shipments, reviews) | Java 21, Spring Boot 3.5.6, MySQL 8, Flyway, Spring Security, JWT, OpenAPI |
| [`frontend/`](frontend/) | Multi-role storefront & dashboards (Public, Customer, Seller, Admin) | React 19, Vite 6, TypeScript, Tailwind CSS v4, TanStack Query, Zustand, Framer Motion, Recharts |

## Quick Start

### 1. Backend (`backend/`)
See [`backend/README.md`](backend/README.md) for full setup details.

```powershell
cd backend
Copy-Item .\set-env.example.ps1 .\set-env.ps1
# Edit set-env.ps1 with your local DB_PASSWORD, JWT_SECRET (>= 32 chars), and ADMIN_PASSWORD (>= 8 chars)
. .\set-env.ps1
mvn spring-boot:run
```

- API Health: `http://localhost:8080/api/health`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### 2. Frontend (`frontend/`)
See [`frontend/README.md`](frontend/README.md) for full setup details.

```powershell
cd frontend
npm install
npm run dev
```

- App: `http://localhost:5173` (or `npx vite --port 3000` if port 5173 is in use)
- Backend URL is configured via `VITE_API_BASE_URL` in `.env.development` (defaults to `http://localhost:8080`).

## Security Notes
- Local environment files (`set-env.ps1`, `.env`, `*.local`) and build outputs are excluded via `.gitignore`.
- Never commit database passwords, JWT secrets, or admin passwords.
