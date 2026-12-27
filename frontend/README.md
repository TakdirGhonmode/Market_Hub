# MarketHub Frontend

Production React + TypeScript + Vite + Tailwind CSS v4 frontend for the existing **MarketHub Spring Boot** multi-vendor marketplace backend (`C:\Users\HP\Videos\markethub1`).

## Tech Stack
- **Core:** React 19, Vite 6, TypeScript (strict), Tailwind CSS v4
- **Animation:** Framer Motion (`<MotionConfig reducedMotion="user">`) + GSAP ScrollTrigger
- **Data & State:** Axios (RFC 9457 `ProblemDetail` normalization), TanStack Query v5, Zustand
- **Routing & Charts:** React Router v7 (code-split via `React.lazy`), Recharts, Lucide React

## Setup & Scripts

```bash
npm install
npm run dev       # http://localhost:5173 (CORS-allowed by backend default)
npm run typecheck # tsc --noEmit
npm run build     # tsc -b && vite build
npm run preview   # preview production dist/
```

Configure the backend base URL in `.env.development` (or `.env`):

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_NAME=MarketHub
VITE_DEFAULT_CURRENCY=INR
```

## Modules Implemented
- **Public:** Home, Products (search, category filter, price range, sort, pagination), Categories, Product Details (reviews & role-aware cart actions), Expanding Search Overlay (`/` shortcut), Mobile Drawer.
- **Auth:** Login, Registration (password strength meter, RFC 9457 field-error mapping), DB-backed role hydration via `GET /api/users/me`.
- **Customer:** Dashboard, Cart, Multi-step Checkout (Shipping → Simulated `CARD`/`UPI` Payment with success/failure toggle → Confirmation), Orders, Order Details (shipment tracking, payment retry, cancel), Profile + Seller Application, Reviews hub (delivered products).
- **Seller:** Status-aware Dashboard with real Recharts analytics, Read-only Store Profile + Owner rename, Product CRUD/soft-delete, Inventory control (pessimistic lock updates), Order Fulfillment (multi-package dispatch, deliver, cancel).
- **Admin:** Dashboard with real Recharts analytics, User Management, Seller Moderation (`PENDING`/`APPROVED`/`SUSPENDED`), Category CRUD, Read-only Catalog View, Order Overview drawer.

## Honest Backend Limits Reflected in UI
- No product image upload/URL schema in backend — editorial navy/brass artwork tiles are used instead.
- No `/api/admin/products`, `PUT /api/sellers/me`, `GET /api/reviews/mine`, wishlist, or refresh-token endpoints exist — none are faked.
- `ReviewView` omits `customerId`, so edit/delete visibility uses best-effort name matching; backend enforces authoritative ownership.
