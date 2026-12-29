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

- **Palette & Dark Mode**: Coral accent (`#E8475F`), warm off-white background (`#FFFAF7`), and dark ink text (`#231B1B`) with a matching warm charcoal dark mode toggled from the navbar (`ThemeProvider`, persisted under `stayease_theme` in `localStorage` — access tokens stay strictly in memory).
- **Typography**: `Fraunces` for headings and display typography, `Inter` for body text and UI (loaded in `index.html`).
- **Components & Motion**: `Button` with subtle press + ripple, `DateRangePicker` interactive calendar popover, shimmer `Skeleton` loaders, `.se-card` lift and image zoom, `PageTransition` (with dynamic `<title>` and focus management), `useScrollReveal` (`IntersectionObserver`), `useDialogFocus`, `ToastViewport` notifications, `ErrorBoundary`, and full `prefers-reduced-motion` support.
- **Design System**: Documented in [design-system/stayease/MASTER.md](design-system/stayease/MASTER.md) (generated with `ui-ux-pro-max` and tailored to StayEase's coral/cream/Fraunces/Inter tokens).
- **Photography**: Free-to-use Unsplash hospitality photos (`src/lib/stockPhotos.ts`) for the Home hero, destination cards, auth editorial panels, and graceful fallbacks when backend `photos` are `null`/empty (lazy-loaded with descriptive `alt` text).

## Authentication Architecture

- **Axios client** (`src/api/client.ts`): configured with `baseURL: '/api/v1'` and `withCredentials: true`.
- **Response unwrapping**: responses matching `{ timeStamp, data, error }` are unwrapped to `data`. Errors reject with an `ApiRequestError` containing `error.message` (when provided by the backend) and `error.status`.
- **In-memory access token** (`src/lib/tokenStore.ts`): the JWT access token is stored strictly in memory — never in `localStorage` or `sessionStorage`.
- **Session restore**: on initial app mount, `AuthProvider` (`src/context/AuthContext.tsx`) calls `POST /auth/refresh` (with no body) using the browser's HttpOnly `refreshToken` cookie, extracts roles from the returned JWT, and fetches `GET /users/profile`.
- **Single-flight 401 refresh & retry**: access tokens expire after 10 minutes. When a non-`/auth/*` request receives HTTP `401`, the response interceptor triggers a single `POST /auth/refresh` call (deduplicated across concurrent requests), stores the new token in memory, updates the `Authorization` header, and retries the original request once. If refresh fails, the in-memory token and user state are cleared.
- **No `Authorization` header on `/auth/*`**: `isAuthEndpoint()` ensures the request interceptor strips any `Authorization` header on requests to `/auth/*` endpoints.
- **JWT role extraction** (`src/lib/jwt.ts`): `GET /users/profile` does not include user roles, so roles are parsed from the JWT `"roles"` claim (a bracketed string such as `"[HOTEL_MANAGER]"` or `"[GUEST]"`).
- **Logout limitation**: the backend does not expose a logout endpoint. Clicking **Log out** clears the in-memory access token and React auth state only; the HttpOnly `refreshToken` cookie stays in the browser until it expires, so reloading the page may restore the session via `POST /auth/refresh` while that cookie remains valid.

## Hotel Search & Details

- **Search form** (`src/components/HotelSearchForm.tsx`): reused on both the Home page and Results page. Validates required city, local `yyyy-MM-dd` dates with no past check-in date, check-out not before check-in, and integer `roomCount >= 1`.
- **URL-synced results** (`src/pages/SearchResultsPage.tsx`): search parameters (`city`, `startDate`, `endDate`, `roomCount`, `page`, `size`) are stored in the URL query string so browser refresh and back navigation preserve the exact results and page. `page` starts at `0`; default `size` is `9`. Includes client-side filters (max price, available-only, dynamic amenities) and sorting scoped to the current page.
- **Pricing**: formatted in INR using `Intl.NumberFormat('en-IN')` (`src/lib/hotelSearch.ts`). Search cards display average price per room per night; room cards display base price per night.
- **Null-safe placeholders**: `photos`, `amenities`, and `contactInfo` (plus individual contact fields and failed image URLs) gracefully fall back to clean placeholders via `ImageWithFallback` and inline fallback text.
- **Hotel details** (`src/pages/HotelDetailsPage.tsx`): bento photo gallery with keyboard-accessible lightbox, hotel active status, amenities, contact details, sticky booking summary card on desktop, and room cards with enabled **Book** buttons. Navigating from search results preserves `startDate`, `endDate`, and `roomCount` in the URL.
- **States**: loading skeletons, empty states, invalid parameter/ID states, and error alerts with retry buttons.

## Booking & Payment Flow

- **Starting a booking** (`src/pages/HotelDetailsPage.tsx`): clicking **Book** on a room card uses the searched dates and room count. If missing or invalid, `BookingDatesModal` prompts for them. Logged-out users are redirected to `/login` and returned to the hotel details page with their selected dates/rooms preserved (`LoginPage` preserves `pathname`, `search`, and `hash`).
- **Double-click prevention**: synchronous `useRef` locks and disabled button states guard `POST /bookings/init`, guest submission, and payment initiation/retry.
- **Checkout & countdown** (`src/pages/BookingCheckoutPage.tsx`): displays the backend-returned `amount` in INR (never calculated on the frontend), booking summary, and a live 10-minute countdown timer based on `createdAt` (`src/lib/bookingTimer.ts`). When expired, guest submission is disabled and a **Start again** button is offered.
- **Guest payload spelling**: `POST /bookings/{id}/addGuests` sends an array of `{ name, gander, age }` where `gander` is `"MALE" | "FEMALE" | "OTHER"` (matching the backend field spelling exactly). If guest saving succeeds and payment fails, the saved flag prevents re-submitting duplicate guests on retry.
- **Payment redirect & `sessionStorage`** (`src/lib/bookingStorage.ts`): before redirecting to `sessionUrl`, the pending booking ID (`stayease_pending_booking_id`) and booking snapshot (`stayease_pending_booking_snapshot`) are saved in `sessionStorage` (access tokens are never stored in `sessionStorage`).
- **Payment success** (`/payments/success`, `src/pages/PaymentSuccessPage.tsx`): polls `POST /bookings/{id}/status` every 2 seconds for up to 30 seconds until `CONFIRMED`; otherwise reports confirmation is still pending with a manual **Check again** button.
- **Payment failure** (`/payments/failure`, `src/pages/PaymentFailurePage.tsx`): reports payment was not completed and allows retrying `POST /bookings/{id}/payments` if the booking snapshot has not expired (10 minutes from `createdAt`).

## My Bookings & Cancellation

- **My Bookings page** (`/my-bookings`, `src/pages/MyBookingsPage.tsx`): protected route linked from `Navbar` (and post-payment confirmation). Calls `GET /users/myBookings` and sorts bookings newest first by `createdAt` (falling back to `id` descending).
- **Status badges**: distinct styles for `RESERVED`, `GUEST_ADDED`, `PAYMENT_PENDING`, `CONFIRMED`, `CANCELLED`, and `EXPIRED`, with amounts formatted in INR.
- **Cancellation** (`src/components/CancelBookingModal.tsx`): **Cancel booking** is shown only for `CONFIRMED` bookings, opens a confirmation dialog noting that a refund will be requested, disables the controls with a synchronous `useRef` lock while `POST /bookings/{id}/cancel` (`204 No Content`) runs, and reloads the list on success.
- **States**: loading skeletons, empty state with link to search, and error alert with retry button.

## Routes & Pages

| Route | Component | Access | Purpose |
| --- | --- | --- | --- |
| `/` | `HomePage` | Public | Hero hotel search form (`city`, `startDate`, `endDate`, `rooms`) and auth-aware links |
| `/hotels/search` | `SearchResultsPage` | Public | Compact search bar, paginated hotel result cards, URL-synced query params |
| `/hotels/:hotelId` | `HotelDetailsPage` | Public | Photo gallery, amenities, contact info, room cards with enabled `Book` buttons and date prompt modal |
| `/bookings/:bookingId` | `BookingCheckoutPage` | Protected (`ProtectedRoute`) | 10-minute expiry countdown, backend amount summary, guest form (`gander`), and payment redirect |
| `/payments/success` | `PaymentSuccessPage` | Protected (`ProtectedRoute`) | Polls booking status every 2s (max 30s) until `CONFIRMED` |
| `/payments/failure` | `PaymentFailurePage` | Protected (`ProtectedRoute`) | Displays failed/cancelled payment notice and allows retry if not expired |
| `/my-bookings` | `MyBookingsPage` | Protected (`ProtectedRoute`) | Lists user bookings newest first with status badges, INR amounts, and cancel flow for `CONFIRMED` bookings |
| `/signup` | `SignupPage` | Public (redirects authenticated users to `/profile`) | Registration form sending `roles` as `"GUEST"` or `"HOTEL_MANAGER"` |
| `/login` | `LoginPage` | Public (redirects authenticated users to previous route incl. query params, or `/profile`) | Sign-in form displaying signup success, logout limitation notice, and backend errors |
| `/profile` | `ProfilePage` | Protected (`ProtectedRoute`) | Displays `id`, `name`, `email`, `gender`, `dateOfBirth`, and role decoded from JWT |
| `*` | `NotFoundPage` | Public | Branded 404 page with navigation back to Home and Search stays |

## Project Structure

```text
src/
├── api/
│   ├── auth.ts                # signupUser, loginUser, refreshAccessToken
│   ├── bookings.ts            # initBooking, addBookingGuests, initiateBookingPayment, getBookingStatus, cancelBooking
│   ├── client.ts              # Axios instance, interceptors, single-flight refresh
│   ├── hotels.ts              # searchHotels, getHotelInfo
│   └── users.ts               # getUserProfile, getMyBookings
├── components/
│   ├── Alert.tsx              # Inline error / success / info alert banner
│   ├── BookingDatesModal.tsx  # Date and room selector modal when missing on Book click
│   ├── BrandLogo.tsx          # StayEase mark and wordmark
│   ├── CancelBookingModal.tsx # Confirmation dialog noting refund request before cancellation
│   ├── HotelCard.tsx          # Search result card preserving dates/rooms to details
│   ├── HotelSearchForm.tsx    # Shared search form with date and room validation
│   ├── ImageWithFallback.tsx  # Image component with graceful missing/error placeholder
│   ├── Navbar.tsx             # Sticky navigation bar with logged-in user and logout
│   ├── Pagination.tsx         # 0-indexed page controls with ellipsis
│   ├── ProtectedRoute.tsx     # Auth guard waiting for initial session restore
│   └── RoomCard.tsx           # Room card with thumbnail switcher and enabled Book button
├── context/
│   ├── AuthContext.tsx        # AuthProvider and session lifecycle
│   ├── authContextObject.ts   # AuthContext definition and TypeScript types
│   └── useAuth.ts             # useAuth consumer hook
├── lib/
│   ├── bookingStorage.ts      # sessionStorage helpers for pending booking ID and snapshot
│   ├── bookingTimer.ts        # 10-minute expiration countdown helper and hook
│   ├── hotelSearch.ts         # INR formatter, local date helpers, validation, URL params
│   ├── jwt.ts                 # Base64url JWT decoder and role parsing/formatting
│   └── tokenStore.ts          # In-memory access token store
├── pages/
│   ├── BookingCheckoutPage.tsx
│   ├── HomePage.tsx
│   ├── HotelDetailsPage.tsx
│   ├── LoginPage.tsx
│   ├── MyBookingsPage.tsx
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
└── api.md                     # Exact API contract used by this frontend
```

## Documentation

- [API Contract](docs/api.md)
- [Changelog](CHANGELOG.md)
