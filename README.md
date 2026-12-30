# StayEase Frontend

Frontend for **StayEase**, an Airbnb-style web application built with React, Vite, TypeScript, Tailwind CSS, React Router, and Axios. This release includes project setup, authentication, hotel search with URL-synced pagination, hotel details, the booking + payment flow, and **My Bookings** with cancellation.

## Prerequisites

- **Node.js** 18+ and **npm**
- **StayEase Spring Boot backend** running at `http://localhost:9091` with context path `/api/v1` (do not modify the backend)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

   The Vite dev server runs on `http://localhost:5173` (`strictPort: true`) and proxies all `/api` requests directly to `http://localhost:9091` with no path rewrite.

3. Build for production:

   ```bash
   npm run build
   ```

4. Lint the codebase:

   ```bash
   npm run lint
   ```

5. Preview the production build:

   ```bash
   npm run preview
   ```

## Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `vite` | Starts dev server on port `5173` (`strictPort: true`) with `/api` proxy to `http://localhost:9091` |
| `build` | `tsc -b && vite build` | Type-checks and builds the production bundle into `dist/` |
| `lint` | `eslint .` | Runs ESLint across all `.ts` and `.tsx` files |
| `preview` | `vite preview` | Serves the production build locally |

## Design & UX System

- **Palette & Verified Contrast**: Coral primary accent (`#E94B5F`) with accessible CTA fill (`#D43449`, hover `#C92A40`), dark navy text (`#0F172A`), warm off-white sections (`#FAF7F5`), and **light mode default for new visitors** with an optional dark mode toggle (`ThemeProvider`, persisted under `stayease_theme` in `localStorage` — access tokens remain strictly in memory).
- **Mobile-first spacing & dates**: `16px` mobile page padding (`.se-container`), `16px` mobile card padding (`Card`), `24px` mobile section gaps, `44px–48px` controls, and formatted display dates (`Wed, 30 Dec` via `formatDisplayDate`, never raw `yyyy-MM-dd`).
- **Typography**: `Plus Jakarta Sans` for headings and `Inter` for body text (loaded in `index.html`).
- **Spacing & Layout**: 8px spacing scale (`--space-1` to `--space-12`), `1200px` max content width (`.se-container` / `Section`), consistent corner radius and shadow tokens.
- **Reusable Primitives**: `Button`, `Input`, `Card`, `Badge`, `Section`, `Skeleton`, `DateRangePicker`, `ToastViewport`, `PageTransition`, `ErrorBoundary`, and `useDialogFocus`.
- **Effects**: CSS-first animations (`transform` & `opacity` only, with `framer-motion` used for route transitions and modal open/close): staggered Home hero entrance + slow zoom, scroll-once section reveals, touch-safe card lift & image zoom (`@media (hover: hover) and (pointer: fine)`), arrow nudges, animated navbar underlines, navbar scroll shrink (`72px → 62px`) + shadow, smooth CSS mobile menu & **Filter & sort** collapse drawers, sliding **My Bookings** tab indicator, sliding toasts, shimmer skeletons, smooth image fade-in, animated SVG checkmark on confirmed payment, and full `prefers-reduced-motion` support.
- **Design System Spec**: [design-system/stayease/MASTER.md](design-system/stayease/MASTER.md).
- **Lazy-loaded routes**: All 13 route pages in `src/App.tsx` are code-split using `React.lazy` and `Suspense` with an accessible loading fallback.
- **No external hotlinking**: All Home hero, destination, auth editorial, and hotel/room fallback images are stored locally under `public/images/` and lazy-loaded (`loading="lazy"` except above-the-fold hero/gallery images).
- **404 & error boundary**: Catch-all `*` route renders `NotFoundPage.tsx`; top-level `ErrorBoundary.tsx` catches unexpected render errors (logging stack details only in dev mode).

## Authentication Architecture

- **Axios client** (`src/api/client.ts`): configured with `baseURL: '/api/v1'` and `withCredentials: true`.
- **Response unwrapping**: responses matching `{ timeStamp, data, error }` are unwrapped to `data`. Errors reject with an `ApiRequestError` containing `error.message` (when provided by the backend) and `error.status`.
- **In-memory access token** (`src/lib/tokenStore.ts`): the JWT access token is stored strictly in memory — never in `localStorage` or `sessionStorage`.
- **Session restore**: on initial app mount, `AuthProvider` (`src/context/AuthContext.tsx`) calls `POST /auth/refresh` (with no body) using the browser's HttpOnly `refreshToken` cookie, extracts roles from the returned JWT, and fetches `GET /users/profile`.
- **Single-flight 401 refresh & retry**: access tokens expire after 10 minutes. When a non-`/auth/*` request receives HTTP `401`, the response interceptor triggers a single `POST /auth/refresh` call (deduplicated across concurrent requests), stores the new token in memory, updates the `Authorization` header, and retries the original request once. If refresh fails, the in-memory token and user state are cleared.
- **No `Authorization` header on `/auth/*`**: `isAuthEndpoint()` ensures the request interceptor strips any `Authorization` header on requests to `/auth/*` endpoints.
- **JWT role extraction** (`src/lib/jwt.ts`): `GET /users/profile` does not include user roles, so roles are parsed from the JWT `"roles"` claim (a bracketed string such as `"[HOTEL_MANAGER]"` or `"[GUEST]"`).
- **Full-screen login & signup pages** (`src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`, `src/components/AuthMediaPanel.tsx`): rendered **without Navbar, Footer, or Back-to-Top** (`App.tsx`). Desktop uses a `35% / 65%` full-screen split: the left panel plays the bundled [login.mp4](public/videos/login.mp4) (`4.1 MiB`, compressed from Pexels video `8974141`, `autoplay`, `muted`, `loop`, `playsInline`, poster fallback [login-poster.jpg](public/videos/login-poster.jpg)) behind a dark overlay with centered `BrandLogo`, and `"Welcome back to your perfect stay"`; the right side centers a `420px` form with a top `"Back to home"` link, light/dark mode toggle, `BrandLogo`, `"Welcome to StayEase"`, subtitle, required fields (`*`), show/hide password toggle, full-width primary CTA (`"Sign in"` / `"Create account"`), and a two-card **Guest** / **Hotel Manager** selector on signup. Mobile hides the entire video panel and never loads video. If `prefers-reduced-motion` is enabled or video playback fails, it falls back cleanly to `login-poster.jpg`. No Google/GitHub buttons, `"Remember this device"`, or `"Forgot Password"` links are included.
- **Logout**: clicking **Log out** calls `POST /auth/logout` (without an `Authorization` header, returning `204 No Content`). Only after it succeeds are the in-memory token and user state cleared, followed by navigating to `/`. If the request fails, an error is shown and the user stays logged in.

## Hotel Search & Details

- **Search form** (`src/components/HotelSearchForm.tsx`, `src/lib/citySearch.ts`): reused on both the Home page and Results page. Offers live fuzzy city suggestions handling case differences (`goa` → `Goa`), alternate names/aliases (`Bangalore`/`Bangaluru` → `Bengaluru`, `Alleppey` → `Alappuzha`, `Kodagu` → `Coorg`, `Bombay` → `Mumbai`), and typos (`varansi` → `Varanasi`, `simla` → `Shimla`). Also validates local `yyyy-MM-dd` dates with no past check-in date, check-out not before check-in, and integer `roomCount >= 1`. Search results automatically try common DB alternate spellings (e.g. `Bangalore` vs `Bengaluru`) if the primary query returns 0 results.
- **URL-synced results** (`src/pages/SearchResultsPage.tsx`): sticky one-line search summary bar (`"Goa · 30-31 Dec · 1 room"`) with an **Edit** button that expands the search form (only the summary bar is sticky), URL query params (`city`, `startDate`, `endDate`, `roomCount`, `page`, `size`), a single **Filter & sort** button covering price/amenity filters and current-page sorting, compact cards (image, name, city, up to 3 amenities, price, `View` — no `"Available"` badge or `"Available only"` filter since backend search does not verify availability), skeleton loaders, empty/error states, and styled pagination (`page` starts at `0`; default `size` is `9`).
- **Pricing**: formatted in INR using `Intl.NumberFormat('en-IN')` (`src/lib/hotelSearch.ts`). Search cards display `"from ₹X / night (average)"`; room cards and the details booking panel display `"starting price / night"`.
- **Curated local fallback images (WebP)**: `src/lib/sampleImages.ts` maps missing or failed backend hotel/room photos to verified local WebP photos of real villas, hotels, and rooms in `public/images/stays/` (matching keywords in property/room names), with **no external hotlinking**. Real backend photos and local Home hero/destination assets always take priority. To disable fallback photos, set `USE_SAMPLE_IMAGES = false` in `src/lib/sampleImages.ts`.
- **Hotel details** (`src/pages/HotelDetailsPage.tsx`): header with name, city, and address; single large photo gallery with clickable thumbnails and keyboard-accessible lightbox (`Escape`, `ArrowLeft`/`ArrowRight`, focus trap); amenities with contextual `lucide-react` icons (`src/lib/amenityIcons.tsx`); contact details; sticky booking panel on desktop and fixed bottom bar on mobile showing selected dates; and room cards with photo, type, capacity, amenities, starting price, and enabled **Book** buttons. Navigating from search results preserves `startDate`, `endDate`, and `roomCount` in the URL.
- **States**: loading skeletons, empty states, invalid parameter/ID states, and error alerts with retry buttons.

## Booking & Payment Flow

- **Starting a booking** (`src/pages/HotelDetailsPage.tsx`): clicking **Book** on a room card uses the searched dates and room count. If missing or invalid, `BookingDatesModal` prompts for them. Logged-out users are redirected to `/login` and returned to the hotel details page with their selected dates/rooms preserved (`LoginPage` preserves `pathname`, `search`, and `hash`).
- **Double-click prevention**: synchronous `useRef` locks and disabled button states guard `POST /bookings/init`, guest submission, and payment initiation/retry.
- **Checkout & countdown** (`src/pages/BookingCheckoutPage.tsx`): displays progress steps (**Dates**, **Guests**, **Payment**), two-column desktop layout (stacked on mobile) with sticky booking summary showing hotel, room, dates, room count, and the backend-returned `amount` in INR (never calculated on the frontend), add/remove guest cards with per-field inline validation, a live 10-minute countdown timer based on `createdAt` (`src/lib/bookingTimer.ts`) highlighted in the last 2 minutes, and a clear expired state offering **Start again**.
- **Guest payload spelling**: `POST /bookings/{id}/addGuests` sends an array of `{ name, gander, age }` where `gander` is `"MALE" | "FEMALE" | "OTHER"` (matching the backend field spelling exactly). If guest saving succeeds and payment fails, the saved flag prevents re-submitting duplicate guests on retry.
- **Payment redirect & `sessionStorage`** (`src/lib/bookingStorage.ts`): before redirecting to `sessionUrl`, the pending booking ID (`stayease_pending_booking_id`) and booking snapshot (`stayease_pending_booking_snapshot`) are saved in `sessionStorage` (access tokens are never stored in `sessionStorage`).
- **Payment success** (`/payments/success`, `src/pages/PaymentSuccessPage.tsx`): clearly presents **Confirming**, **Confirmed**, and **Still pending** states (polling `POST /bookings/{id}/status` every 2 seconds for up to 30 seconds until `CONFIRMED`) with links to **My Bookings** and a manual **Check again** button.
- **Payment failure** (`/payments/failure`, `src/pages/PaymentFailurePage.tsx`): reports payment was not completed with countdown urgency highlight and allows retrying `POST /bookings/{id}/payments` only if the booking snapshot has not expired (10 minutes from `createdAt`).

## My Bookings & Cancellation

- **My Bookings page** (`/my-bookings`, `src/pages/MyBookingsPage.tsx`): protected route linked from `Navbar` (and post-payment pages). Calls `GET /users/myBookings`, sorts bookings newest first by `createdAt` (falling back to `id` descending), and displays all four tabs (**All**, **Confirmed**, **Pending**, **Cancelled**) side-by-side at `375px` with compact cards placing **View bill** and a subtler **Cancel booking** button side-by-side.
- **Status badges**: distinct `Badge` variants for `RESERVED`, `GUEST_ADDED`, `PAYMENT_PENDING`, `CONFIRMED`, `CANCELLED`, and `EXPIRED`, with dates, rooms, guests, and amounts formatted in INR.
- **View bill & PDF download** (`src/components/BookingBillModal.tsx`, `src/lib/bookingBillPdf.ts`, `src/lib/bookingBill.ts`, `src/lib/billLogo.ts`): redesigned plain-language single-column 5-section bill matching the A4 PDF (`StayEase-Bill-{id}.pdf`, `jsPDF` + `jspdf-autotable` lazy-loaded on click): **Header**, **Booked by** beside **Hotel**, **Stay details**, **Visitor details** (`No.`, `Name`, `Gender` from `gander`, `Age`), and **Bill details** with a one-line summary (`"{N} nights × {R} rooms · Room price … + extra charges … = …"`), three columns (**Description**, **Why it applies**, **Amount**; stacked vertically under charge name on mobile), all four dynamic lines always shown (`0.00` and `"Not applied"` when zero; negative Demand adjustment shown as a discount), exact explanations for **Room price**, **Demand adjustment**, **Limited rooms charge** (`"Price rises when more than half the rooms are booked"`), **Last-minute (+15%)** (`"Applies to stays on the booking day or the next day"`), **Holiday (+25%)** (`"Applies on public holidays (+25%)"`, shown only when non-zero for older bookings), and **Grand total**, plus the compounding note below the table. Stored amounts are never altered; mismatches beyond rounding show a warning. Cancelled bills are marked `CANCELLED` without claiming a refund was completed; PDF download is offered only for `CONFIRMED` and `CANCELLED`.
- **Cancellation** (`src/components/CancelBookingModal.tsx`): **Cancel booking** is shown only for `CONFIRMED` bookings, opens an accessible confirmation modal noting that a refund will be requested, disables controls with a synchronous `useRef` lock while `POST /bookings/{id}/cancel` (`204 No Content`) runs, displays success/error toasts, and reloads the list on success.
- **States**: shimmer skeleton loaders, empty states (both overall and per tab), and error alert with retry button.

## Hotel Manager Dashboard

- **Role-based access** (`src/components/ManagerRoute.tsx`): `/manager` and `/manager/hotels/:hotelId` are accessible only to users whose JWT `roles` claim includes `HOTEL_MANAGER` (`hasHotelManagerRole` in `src/lib/jwt.ts`). The **Manager** link in `Navbar` is shown only to those users. Non-manager authenticated users see a `403` access-restricted screen; unauthenticated users are redirected to `/login`.
- **Hotels list** (`/manager`, `src/pages/ManagerHotelsPage.tsx`): calls `GET /admin/hotels` and provides create (`POST /admin/hotels`), edit (`PUT /admin/hotels/{hotelId}` sending the complete hotel object including unchanged values and existing `active`), and delete (`DELETE /admin/hotels/{hotelId}`, `204 No Content`) with confirmation dialog. New hotels are active automatically (no Activate button).
- **Hotel & rooms management** (`/manager/hotels/:hotelId`, `src/pages/ManagerHotelDetailsPage.tsx`): calls `GET /admin/hotels/{hotelId}` and `GET /admin/hotels/{hotelId}/rooms`, with tabs for **Rooms**, **Bookings**, **Reports**, and **Availability**:
  - **Rooms**: create (`POST`), edit (`PUT` using data from the room list — no single-room `GET`), and delete (`DELETE`, `204 No Content`).
  - **Bookings** (`ManagerBookingsTab.tsx`): `GET /admin/hotels/{hotelId}/bookings` rendered as a responsive table (and stacked mobile cards) with status badges and INR amounts.
  - **Reports** (`ManagerReportsTab.tsx`): `GET /admin/hotels/{hotelId}/reports?startDate&endDate` defaulting to the last 30 days (filtered by booking creation date) with INR cards for confirmed bookings, total revenue (`totalCount`), and average revenue (`avgRevenue`).
  - **Availability** (`ManagerAvailabilityTab.tsx`): select a room, inspect paginated daily inventory (`GET /admin/inventory/rooms/{roomId}`), and update a date range (`PATCH /admin/inventory/rooms/{roomId}`, always sending `startDate`, `endDate`, `surgeFactor`, and `closed`) with confirmation before closing dates.
- **Forms & validation** (`HotelFormModal.tsx`, `RoomFormModal.tsx`, `MultiValueListInput.tsx`): inline validation, add/remove inputs for multiple photo URLs (with preview & `http://`/`https://` check) and amenities, and a clear note on the **Edit room** form that price or room count changes may not update existing availability.
- **Delete safety** (`ConfirmDeleteModal.tsx`): requires confirmation before deleting hotels/rooms or closing dates and displays the backend's exact error message if a request fails.

## Routes & Pages

| Route | Component | Access | Purpose |
| --- | --- | --- | --- |
| `/` | `HomePage` | Public | Restored coastal infinity-pool hero (`hero-stay.jpg`) with glass search bar, **Where will India take you?** 20-destination showcase (4 categories, auto-slide carousel, glass prev/next arrows, mobile swipe, category-scoped counter, and "View all 20 destinations" modal), Popular Destinations (`Goa`, `Mumbai`, `Jaipur`, `Bengaluru`), Why StayEase, How It Works (Search / Book / Pay), and host sign-up banner |
| `/hotels/search` | `SearchResultsPage` | Public | Compact search bar, paginated hotel result cards, URL-synced query params |
| `/hotels/:hotelId` | `HotelDetailsPage` | Public | Photo gallery, amenities, contact info, room cards with enabled `Book` buttons and date prompt modal |
| `/bookings/:bookingId` | `BookingCheckoutPage` | Protected (`ProtectedRoute`) | 10-minute expiry countdown, backend amount summary, guest form (`gander`), and payment redirect |
| `/payments/success` | `PaymentSuccessPage` | Protected (`ProtectedRoute`) | Polls booking status every 2s (max 30s) until `CONFIRMED` |
| `/payments/failure` | `PaymentFailurePage` | Protected (`ProtectedRoute`) | Displays failed/cancelled payment notice and allows retry if not expired |
| `/my-bookings` | `MyBookingsPage` | Protected (`ProtectedRoute`) | Lists user bookings newest first with status badges, INR amounts, and cancel flow for `CONFIRMED` bookings |
| `/manager` | `ManagerHotelsPage` | `HOTEL_MANAGER` only (`ManagerRoute`) | Hotel manager's properties list with create, edit, delete, and link to rooms |
| `/manager/hotels/:hotelId` | `ManagerHotelDetailsPage` | `HOTEL_MANAGER` only (`ManagerRoute`) | Hotel details (edit/delete) and room CRUD (using room list data; no Activate button) |
| `/signup` | `SignupPage` | Public (redirects authenticated users to `/profile`) | Full-screen `35% / 65%` registration page (no navbar/footer) with desktop video panel, light/dark toggle, `"Back to home"`, show/hide password, and **Guest** / **Hotel Manager** selector |
| `/login` | `LoginPage` | Public (redirects authenticated users to previous route incl. query params, or `/profile`) | Full-screen `35% / 65%` sign-in page (no navbar/footer) with desktop video panel, light/dark toggle, `"Back to home"`, show/hide password, signup success banner, and backend errors |
| `/profile` | `ProfilePage` | Protected (`ProtectedRoute`) | Centered `900px` profile page with coral-to-peach glass header, auto-refresh on mount (`"Try again"` on error), `"Complete your profile"` progress bar, clickable `"Add gender"` / `"Add date of birth"` links, two-column **Personal details**, **Quick links** (**My Bookings** + **Manager Dashboard** for managers), `EditProfileModal` (`PATCH /users/profile`), and quiet **Log out** with confirmation modal |
| `*` | `NotFoundPage` | Public | Branded 404 page with navigation back to Home and Search stays |

## Project Structure

```text
src/
├── api/
│   ├── adminHotels.ts         # Hotel manager CRUD for /admin/hotels and rooms
│   ├── auth.ts                # signupUser, loginUser, logoutUser, refreshAccessToken
│   ├── bookings.ts            # initBooking, addBookingGuests, initiateBookingPayment, getBookingStatus, cancelBooking
│   ├── client.ts              # Axios instance, interceptors, single-flight refresh
│   ├── hotels.ts              # searchHotels, getHotelInfo
│   └── users.ts               # getUserProfile, updateUserProfile, getMyBookings
├── components/
│   ├── Alert.tsx              # Inline error / success / info alert banner
│   ├── AuthMediaPanel.tsx     # Auth poster/desktop video panel with pause/play & reduced-motion fallback
│   ├── Badge.tsx              # Reusable semantic status/label badge
│   ├── BookingDatesModal.tsx  # Date and room selector modal when missing on Book click
│   ├── BrandLogo.tsx          # StayEase mark and wordmark
│   ├── Button.tsx             # Accessible coral/neutral button with press + ripple
│   ├── CancelBookingModal.tsx # Confirmation dialog noting refund request before cancellation
│   ├── Card.tsx               # Reusable card with consistent radius, shadow, hover lift
│   ├── ConfirmDeleteModal.tsx # Focus-trapped delete confirmation showing backend errors
│   ├── DateRangePicker.tsx    # Interactive calendar popover date-range picker
│   ├── ErrorBoundary.tsx      # Top-level render error recovery screen
│   ├── Footer.tsx             # Dark navy footer with working links only
│   ├── HotelCard.tsx          # Search result card preserving dates/rooms to details
│   ├── HotelFormModal.tsx     # Create/edit hotel modal preserving `active`
│   ├── HotelSearchForm.tsx    # Shared search form with date focus trigger & validation
│   ├── ImageWithFallback.tsx  # Image component with graceful missing/error placeholder
│   ├── Input.tsx              # Reusable accessible input with label, helper, and error
│   ├── ManagerAvailabilityTab.tsx # Room inventory table and date-range update form
│   ├── ManagerBookingsTab.tsx # Hotel manager bookings table and mobile cards
│   ├── ManagerReportsTab.tsx  # Revenue report date range and INR KPI cards
│   ├── ManagerRoute.tsx       # HOTEL_MANAGER role guard for /manager routes
│   ├── MultiValueListInput.tsx # Add/remove input for multiple photo URLs & amenities
│   ├── Navbar.tsx             # Sticky navbar turning solid on scroll with mobile drawer
│   ├── PageTransition.tsx     # Dynamic route titles, scroll-to-top, and focus transfer
│   ├── Pagination.tsx         # 0-indexed page controls with ellipsis
│   ├── ProtectedRoute.tsx     # Auth guard waiting for initial session restore
│   ├── RoomCard.tsx           # Room card with thumbnail switcher and enabled Book button
│   ├── RoomFormModal.tsx      # Create/edit room modal with availability notice on edit
│   ├── Section.tsx            # 1200px max-width section with 8px rhythm & scroll reveal
│   ├── Skeleton.tsx           # Shimmer loading placeholder
│   ├── SunsetScrollShowcase.tsx # 5+5 scroll-driven sunset destination showcase below hero
│   └── ToastViewport.tsx      # Always-mounted polite/assertive toast live regions
├── context/
│   ├── AuthContext.tsx        # AuthProvider and session lifecycle
│   ├── authContextObject.ts   # AuthContext definition and TypeScript types
│   └── useAuth.ts             # useAuth consumer hook
├── lib/
│   ├── amenityIcons.tsx       # Keyword-to-Lucide icon mapper for hotel and room amenities
│   ├── bookingStorage.ts      # sessionStorage helpers for pending booking ID and snapshot
│   ├── bookingTimer.ts        # 10-minute expiration countdown helper and hook
│   ├── hotelSearch.ts         # INR formatter, local date helpers, validation, URL params
│   ├── jwt.ts                 # Base64url JWT decoder and role parsing/formatting
│   ├── sampleImages.ts        # Temporary single helper for deterministic Picsum sample images
│   └── tokenStore.ts          # In-memory access token store
├── pages/
│   ├── BookingCheckoutPage.tsx
│   ├── HomePage.tsx
│   ├── HotelDetailsPage.tsx
│   ├── LoginPage.tsx
│   ├── ManagerHotelDetailsPage.tsx
│   ├── ManagerHotelsPage.tsx
│   ├── MyBookingsPage.tsx
│   ├── NotFoundPage.tsx
│   ├── PaymentFailurePage.tsx
│   ├── PaymentSuccessPage.tsx
│   ├── ProfilePage.tsx
│   ├── SearchResultsPage.tsx
│   └── SignupPage.tsx
├── types/
│   ├── api.ts                 # ApiResponse, ApiErrorPayload, ApiRequestError
│   ├── auth.ts                # Auth DTOs, UserProfile, JwtPayload
│   ├── booking.ts             # Booking, BookingStatus, MyBookingItem, GuestInput ("gander"), payment/status DTOs
│   └── hotel.ts               # Hotel, ContactInfo, Room, Search & Info DTOs
├── App.tsx
├── index.css
├── main.tsx
└── vite-env.d.ts
docs/
├── api.md                   # Exact API contract used by this frontend
└── credits.md               # Local image and optional auth video credits for public/
public/
├── images/                  # Local web-sized hero, destination, and banner photos
└── videos/                  # Bundled login.mp4 (4.1 MiB) and login-poster.jpg (133 KB)
```

## Documentation

- [API Contract](docs/api.md)
- [Known Backend Issues](docs/known-issues.md)
- [Image Credits](docs/credits.md)
- [Design System](design-system/stayease/MASTER.md)
- [Changelog](CHANGELOG.md)
