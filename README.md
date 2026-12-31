# BookStore Frontend

Modernized TypeScript **Next.js 14 (App Router)** storefront integrated with the PostgreSQL-backed [bookstore-backend](../bookstore-backend) REST API (`/api/v1/*`).

> **Modernization Context:** Migrated from untyped JavaScript/JSX (`localStorage._id` auth tracking, client-side filtering, and mock card inputs) on branch `modernization/api-integration` to strict TypeScript, centralized typed API communication, cookie-backed session hydration, and full catalog/cart/order/admin workflows.

---

## Key Improvements

- **Strict TypeScript:** Ported all App Router pages, components, and API contracts to strict TypeScript (`tsconfig.json`, `npm run typecheck`).
- **Centralized API Client ([app/lib/api.ts](app/lib/api.ts)):** Typed `authApi`, `usersApi`, `booksApi`, `cartApi`, and `ordersApi` modules configured via `NEXT_PUBLIC_API_URL`, with `credentials: 'include'`, CSRF header forwarding, and uniform `ApiError` handling.
- **Verified Session & Cart State ([app/providers/StoreProvider.tsx](app/providers/StoreProvider.tsx)):** Replaced `localStorage` identity checks and polling with `GET /api/v1/auth/me` and synchronized cart state (`GET /api/v1/cart`).
- **Complete E-Commerce Flows:**
  - Registration, login, logout, and protected profile view (`/user/[userId]`).
  - Debounced server-side catalog search, genre & in-stock filtering, pagination (`/catalog`, `/catalog/categories/[category]`), and book detail view (`/catalog/[bookId]`).
  - Cart item management and transactional order placement (`/checkout`, `/ordersuccessful`).
  - Customer order history, order detail with immutable price snapshots, and pending-order cancellation (`/orders`, `/orders/[orderId]`).
  - Role-gated Admin Dashboard (`/admin`) for catalog CRUD and order status management.
- **Loading, Empty & Error States:** Consistent skeleton loaders, empty-state CTAs, and retryable error banners across routes.

---

## Screenshots

![Storefront Home](docs/screenshots/home.png)
![Catalog Search & Filters](docs/screenshots/catalog.png)
![Order History](docs/screenshots/orders.png)

---

## Getting Started

1. Ensure `bookstore-backend` is running and migrated (see [bookstore-backend/README.md](../bookstore-backend/README.md)).
2. Configure environment variables:

```bash
cp .env.example .env
# Set NEXT_PUBLIC_API_URL (e.g. http://localhost:5000 or http://localhost:5050)
```

3. Install dependencies and run locally:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Scripts & Verification

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm run build       # next build (standalone output)
npm start           # next start
```

Automated CI verification runs on pushes and pull requests via [.github/workflows/ci.yml](.github/workflows/ci.yml).

---

## Docker

Built as a multi-stage standalone Next.js image via [Dockerfile](Dockerfile):

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:5000 -t bookstore-frontend .
docker run -p 3000:3000 bookstore-frontend
```
