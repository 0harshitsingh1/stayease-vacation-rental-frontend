# StayEase Frontend

Frontend for **StayEase**, a vacation rental booking web application built with React, TypeScript, Vite, and Tailwind CSS.

> **Backend Repository:** [stayease-vacation-rental-backend](https://github.com/0harshitsingh1/stayease-vacation-rental-backend) (Spring Boot API running at `http://localhost:9091/api/v1`)

---

## Features

- **Home & Discovery** — Framed coastal hero with search bar, 20-destination carousel across India, popular city shortcuts, and responsive light/dark mode.
- **Hotel Search & Details** — Fuzzy city suggestions, URL-synced pagination, current-page filter & sort, image gallery with keyboard-accessible lightbox, room cards, and sticky booking summary.
- **Booking & Stripe Payments** — 10-minute room hold countdown, guest details form, Stripe checkout redirect, payment status polling (`/payments/success`), and retry on failure.
- **My Bookings & PDF Bills** — Status tabs (`All`, `Confirmed`, `Pending`, `Cancelled`), cancellation confirmation dialog, clear charge breakdown, and on-demand A4 PDF download (`jsPDF`).
- **Profile & Auth** — Full-screen login/signup pages with desktop looping video, in-memory JWT access tokens with HttpOnly refresh cookie auto-renewal, profile editing, and logout confirmation.
- **Hotel Manager Dashboard** — Role-protected (`/manager`) CRUD for hotels and rooms, bookings list, INR revenue reports, and daily room availability controls.

---

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 6, React Router 7
- **Styling & UI:** Tailwind CSS 4, Lucide Icons, Plus Jakarta Sans & Inter
- **Motion:** Framer Motion, Lenis smooth scroll
- **HTTP & Auth:** Axios with single-flight `401` token refresh
- **PDF Export:** jsPDF + jspdf-autotable (lazy-loaded on click)

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- StayEase Spring Boot backend running at `http://localhost:9091`

### Install & Run

```bash
npm install
npm run dev
```

The app runs at **`http://localhost:5173`** and proxies all `/api` requests to **`http://localhost:9091`** (configured in `vite.config.ts`).

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `5173` |
| `npm run build` | Type-check and build production bundle into `dist/` |
| `npm run lint` | Run ESLint across the codebase |
| `npm run preview` | Preview the production build locally |

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Home page, search, and destination showcase |
| `/hotels/search` | Public | Search results, filters, and pagination |
| `/hotels/:hotelId` | Public | Hotel gallery, amenities, and room booking |
| `/login` | Public | Sign-in page |
| `/signup` | Public | Registration (`Guest` or `Hotel Manager`) |
| `/bookings/:bookingId` | Authenticated | Guest form, 10-min countdown, and payment redirect |
| `/payments/success` | Authenticated | Payment confirmation polling |
| `/payments/failure` | Authenticated | Failed payment notice and retry |
| `/my-bookings` | Authenticated | Bookings list, cancellation, and PDF bill download |
| `/profile` | Authenticated | View/edit profile details and log out |
| `/manager` | `HOTEL_MANAGER` | Manage hotels list |
| `/manager/hotels/:hotelId` | `HOTEL_MANAGER` | Manage rooms, bookings, reports, and availability |

---

## Project Structure

```text
src/
├── api/          # Axios client and endpoint services (auth, users, hotels, bookings, admin)
├── components/   # Reusable UI, navigation, search, modals, and manager tabs
├── context/      # Auth, theme, toast, and smooth scroll providers
├── hooks/        # Dialog focus and scroll reveal hooks
├── lib/          # Helpers (JWT, city search, dates, INR formatting, PDF bill)
├── pages/        # Route-level pages (lazy-loaded)
└── types/        # Shared TypeScript DTOs
public/
├── images/       # Local web-sized photos and WebP fallbacks
└── videos/       # Auth background video and poster
docs/             # Detailed API contract, credits, known issues, and verification report
```

---

## Important Notes

- **API Binding:** Dev proxy target is in `vite.config.ts`; Axios `baseURL` (`/api/v1`) and auth interceptors are in `src/api/client.ts`.
- **Auth Storage:** JWT access tokens stay in memory only — never in `localStorage` or `sessionStorage`. Only theme preference (`stayease_theme`) uses `localStorage`, and pending checkout state uses `sessionStorage`.
- **Local Assets:** All hero/destination photos, fallback room/hotel WebP images, and the auth video are bundled locally under `public/`.

---

## Documentation

- [API Contract](docs/api.md)
- [Known Backend Issues](docs/known-issues.md)
- [Verification Report](docs/verification.md)
- [Media Credits](docs/credits.md)
- [Design System](design-system/stayease/MASTER.md)
- [Changelog](CHANGELOG.md)
