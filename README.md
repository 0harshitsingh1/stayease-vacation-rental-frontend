# StayEase Frontend

Frontend for **StayEase**, a vacation rental and hotel booking web application built with React, TypeScript, Vite, and Tailwind CSS.

> **Backend Repository:** [stayease-vacation-rental-backend](https://github.com/0harshitsingh1/stayease-vacation-rental-backend)

---

## Features

- **Home & Discovery** — Interactive 3D destination hero with search bar, popular city cards (Goa, Mumbai, Jaipur, Bengaluru), modal listing all 20 hero destinations, feature overview, host sign-up banner, and light/dark mode.
- **Destinations** — Browse all 28 states and 8 union territories (`/destinations`) with interactive showcase pages (`/destinations/:slug`).
- **Hotel Search & Details** — City suggestions, flexible date and room selection, filters and sorting on current results, photo gallery with lightbox, room cards, and sticky booking summary.
- **Booking & Stripe Checkout** — 10-minute room hold countdown, guest details form, Stripe checkout redirect, payment status confirmation (`/payments/success`), and retry on failure.
- **My Bookings & PDF Bills** — Status tabs (`All`, `Confirmed`, `Pending`, `Cancelled`), cancellation confirmation dialog, itemized charge breakdown, and on-demand A4 PDF download (`jsPDF`).
- **Profile & Accounts** — Full-screen login/signup pages with a desktop looping background video, guest and hotel manager roles, profile editing, and logout confirmation.
- **Hotel Manager Dashboard** — Manage hotels and rooms, view bookings, inspect INR revenue reports, and control daily room availability and pricing.

---

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 6, React Router 7
- **Styling & UI:** Tailwind CSS 4, Lucide Icons, Sora, Plus Jakarta Sans, Instrument Serif, Inter
- **Motion:** Framer Motion, Lenis smooth scroll
- **HTTP Client:** Axios
- **PDF Export:** jsPDF + jspdf-autotable (loaded on demand)

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- StayEase backend API running locally

### Install & Run

```bash
npm install
npm run dev
```

The dev server starts on **`http://localhost:5173`** and proxies `/api` requests to the backend configured in `vite.config.ts`.

### Scripts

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
| `/` | Public | Home page, search, popular cities, and FAQ |
| `/destinations` | Public | Browse all 28 states and 8 union territories |
| `/destinations/:slug` | Public | Interactive state showcase and nearby stay link |
| `/hotels/search` | Public | Search results, filters, and sorting |
| `/hotels/:hotelId` | Public | Hotel gallery, amenities, and room booking |
| `/login` | Public | Sign-in page |
| `/signup` | Public | Registration (`Guest` or `Hotel Manager`) |
| `/bookings/:bookingId` | Authenticated | Guest form, 10-min hold timer, and payment redirect |
| `/payments/success` | Authenticated | Payment confirmation status |
| `/payments/failure` | Authenticated | Failed payment notice and retry |
| `/my-bookings` | Authenticated | Bookings list, cancellation, and PDF bill download |
| `/profile` | Authenticated | View/edit profile details and log out |
| `/manager` | Hotel Manager | Manage hotels list |
| `/manager/hotels/:hotelId` | Hotel Manager | Manage rooms, bookings, reports, and availability |

---

## Project Structure

```text
src/
├── components/
│   ├── auth/        # AuthMediaPanel
│   ├── booking/     # BookingBillModal, BookingDatesModal, CancelBookingModal
│   ├── common/      # Reusable UI primitives, pickers, skeletons, error boundary
│   ├── explore/     # Explore banner slider & discovery sections
│   ├── home/        # 3D hero scene & destination modal
│   ├── hotel/       # HotelCard, HotelSearchForm, RoomCard
│   ├── layout/      # Navbar, Footer, MobileBottomNav, route guards, transitions
│   ├── manager/     # Hotel/room modals & manager workspace tabs
│   └── profile/     # EditProfileModal, LogoutConfirmModal
├── context/         # Auth, theme, toast, and smooth scroll providers
├── data/            # Static destination & Indian state datasets
├── hooks/           # useAuth, useTheme, useToast, useSmoothScroll, useDialogFocus
├── pages/           # Route-level pages (lazy-loaded)
├── services/        # Axios client and API endpoint modules
├── types/           # Shared TypeScript types
└── utils/           # Formatting, search, storage, and PDF bill helpers
public/
├── images/          # Locally stored photos and WebP fallbacks
└── videos/          # Desktop auth background video and poster
```

---

## API Overview

The frontend communicates with `/api/v1` (configured in `src/services/client.ts` and proxied in `vite.config.ts`).

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh` |
| Profile & Bookings | `GET /users/profile`, `PATCH /users/profile`, `GET /users/myBookings` |
| Hotels | `POST /hotels/search`, `GET /hotels/{hotelId}/info` |
| Checkout & Payment | `POST /bookings/init`, `POST /bookings/{id}/addGuests`, `POST /bookings/{id}/payments`, `POST /bookings/{id}/status`, `POST /bookings/{id}/cancel` |
| Manager | `GET/POST /admin/hotels`, `GET/PUT/DELETE /admin/hotels/{hotelId}`, `GET/POST /admin/hotels/{hotelId}/rooms`, `PUT/DELETE /admin/hotels/{hotelId}/rooms/{roomId}`, `GET /admin/hotels/{hotelId}/bookings`, `GET /admin/hotels/{hotelId}/reports`, `GET/PATCH /admin/inventory/rooms/{roomId}` |

*All monetary values are displayed in Indian Rupees (INR). Backend response amounts are displayed verbatim without recalculation on the frontend.*

---

## Media Credits

All images and videos are stored locally under `public/` and sourced from free-licence libraries:

- **Home & destination photos:** Free-licence photographs from [Unsplash](https://unsplash.com/license) (`hero-stay.jpg`, `dest-goa.jpg`, `dest-mumbai.jpg`, `dest-jaipur.jpg`, `dest-bengaluru.jpg`, `host-banner.jpg`, `stays/*.webp`) and [Wikimedia Commons](https://commons.wikimedia.org).
- **Auth background video (`public/videos/login.mp4` & `login-poster.jpg`):** [Pexels Video 8974141](https://www.pexels.com/video/a-time-lapse-video-of-a-luxury-home-with-ocean-view-8974141/) (Pexels License; desktop only, hidden on mobile).
- Real photos returned by the backend always take priority over local fallback images. To turn off local fallback images, set `USE_SAMPLE_IMAGES = false` in `src/utils/sampleImages.ts`.

---

## Notes

- Keep all environment files and credentials out of source control.
- See [CHANGELOG.md](CHANGELOG.md) for version history.
