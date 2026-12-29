# Changelog

All notable changes to the StayEase frontend will be documented in this file.

## [0.5.0] - 2026-12-30

### Changed

- Redesigned the full StayEase frontend with an original warm boutique Airbnb-style aesthetic: coral `#E8475F`, warm off-white `#FFFAF7`, dark text `#231B1B`, matching dark mode (`ThemeProvider`, `stayease_theme` key in `localStorage`), and **Fraunces** + **Inter** typography (`index.html`, `src/index.css`).
- Added reusable `Button` (press + ripple), `ToastProvider`/`ToastViewport`, `PageTransition`, `Footer`, and `useScrollReveal` (`IntersectionObserver`) with `prefers-reduced-motion` support.
- Added curated free-to-use Unsplash hospitality photography (`src/lib/stockPhotos.ts`) and upgraded `ImageWithFallback` to support `fallbackSrc` when backend `photos` are `null`/empty.
- Upgraded `Navbar` with Explore/My Bookings links, theme toggle, and responsive mobile menu.
- Redesigned **Home** (`/`): editorial photo hero with floating pill search bar, vibe/category chips, 6 destination cards linking to real `/hotels/search` queries, highlights strip, and CTA band.
- Redesigned **Search Results** (`/hotels/search`): upgraded `HotelCard` and `Pagination`, plus clearly labeled client-side filters (max price, available-only, amenities) and sorting scoped to the current page.
- Redesigned **Hotel Details** (`/hotels/:hotelId`): bento photo gallery with keyboard-accessible lightbox, upgraded `RoomCard` and `BookingDatesModal`, and sticky desktop booking summary card.
- Redesigned **Booking Checkout** (`/bookings/:bookingId`): 3-step indicator, countdown pill, warm guest cards (`gander` spelling preserved), and sticky summary card with server-returned INR amount.
- Redesigned **Payment Success & Failure** (`/payments/success`, `/payments/failure`): polling progress bar, explicit **Still pending** state after 30s, toast feedback, and polished retry/expired views.
- Redesigned **My Bookings** (`/my-bookings`): status summary pills, dark-mode badges for all 6 statuses, upgraded `CancelBookingModal`, and toast feedback.
- Redesigned **Profile** (`/profile`), **Login** (`/login`), **Signup** (`/signup`), and `ProtectedRoute` with split editorial auth panels and warm light/dark cards.
- Added `NotFoundPage` (`*` 404 route), `ErrorBoundary` wrapper, dynamic per-route `<title>` updates, route-change focus management to `#main-content`, accessible dialog focus trapping (`useDialogFocus`), always-mounted toast live regions, touch-safe hover gating, `tabular-nums`, and Subframe-inspired editorial split band + dark charcoal footer.
- Saved harmonized `ui-ux-pro-max` design system specification to `design-system/stayease/MASTER.md`.
- Added interactive `DateRangePicker` calendar popover (`src/components/DateRangePicker.tsx`) integrated into `HotelSearchForm` and `BookingDatesModal` (with unclipped hero overflow and responsive mobile sizing).
- Added reusable shimmer `Skeleton` loader (`src/components/Skeleton.tsx`) across Search Results, Hotel Details, and My Bookings.

## [0.4.0] - 2026-12-29

### Added

- `BookingStatus` and `MyBookingItem` types (`src/types/booking.ts`) covering `RESERVED`, `GUEST_ADDED`, `PAYMENT_PENDING`, `CONFIRMED`, `CANCELLED`, and `EXPIRED`.
- `getMyBookings` (`GET /users/myBookings` in `src/api/users.ts`) and `cancelBooking` (`POST /bookings/{id}/cancel`, no body, `204 No Content` in `src/api/bookings.ts`).
- `CancelBookingModal` (`src/components/CancelBookingModal.tsx`) informing users that a refund will be requested before cancellation, with disabled controls while cancelling.
- Protected `MyBookingsPage` (`/my-bookings`, `src/pages/MyBookingsPage.tsx`) sorted newest first by `createdAt` (fallback `id`), displaying status badges, INR amounts, guest summaries, loading skeletons, empty state, error retry, and **Cancel booking** strictly for `CONFIRMED` bookings (reloading the list after cancellation).
- Added **My Bookings** link to `Navbar` for authenticated users and updated `PaymentSuccessPage` with a **View My Bookings** button.
- Updated `README.md`, `docs/api.md`, and `CHANGELOG.md`.

### Known Limitations

- The backend expects the guest gender field spelled `"gander"`.
- The backend does not provide a logout endpoint. Logging out clears only the in-memory access token and client auth state; the HttpOnly `refreshToken` cookie remains valid until expiration and may restore the session on page reload.

## [0.3.0] - 2026-12-29

### Added

- Booking and payment TypeScript types (`src/types/booking.ts`), preserving the backend's exact `"gander"` field spelling (`"MALE" | "FEMALE" | "OTHER"`).
- Booking API service functions (`src/api/bookings.ts`): `initBooking` (`POST /bookings/init`), `addBookingGuests` (`POST /bookings/{id}/addGuests`), `initiateBookingPayment` (`POST /bookings/{id}/payments`, no body), and `getBookingStatus` (`POST /bookings/{id}/status`, no body).
- `sessionStorage` helpers (`src/lib/bookingStorage.ts`) to persist pending booking ID and snapshot before redirecting to payment (access tokens remain strictly in memory).
- 10-minute expiration countdown helper and React hook (`src/lib/bookingTimer.ts`) based on booking `createdAt`.
- `BookingDatesModal` component (`src/components/BookingDatesModal.tsx`) to collect dates and rooms when clicking **Book** without searched values.
- Enabled **Book** button on `RoomCard` (`src/components/RoomCard.tsx`) with loading spinner and disabled double-click guard.
- Preserved `startDate`, `endDate`, and `roomCount` query parameters on hotel detail links (`HotelCard.tsx`) and updated `LoginPage` to preserve `pathname`, `search`, and `hash` when redirecting back after login.
- Protected `BookingCheckoutPage` (`/bookings/:bookingId`) showing backend-returned `amount` in INR, 10-minute countdown timer, expiration state with **Start again**, dynamic guest form (`name`, `gander`, `age`), duplicate-guest retry guard, and payment redirect.
- Protected `PaymentSuccessPage` (`/payments/success`) polling `POST /bookings/{id}/status` every 2 seconds for up to 30 seconds until `CONFIRMED`, otherwise reporting still pending with **Check again**.
- Protected `PaymentFailurePage` (`/payments/failure`) reporting payment was not completed and allowing **Retry payment** when not expired.
- Synchronous `useRef` locks preventing double clicks from creating duplicate bookings or payment sessions.
- Updated `README.md`, `docs/api.md`, and `CHANGELOG.md`.

### Known Limitations

- My Bookings and booking cancellation are not implemented yet.
- The backend expects the guest gender field spelled `"gander"`.
- The backend does not provide a logout endpoint. Logging out clears only the in-memory access token and client auth state; the HttpOnly `refreshToken` cookie remains valid until expiration and may restore the session on page reload.

## [0.2.0] - 2026-12-29

### Added

- Hotel search and hotel details TypeScript types (`src/types/hotel.ts`).
- Hotel API service functions `searchHotels` (`POST /hotels/search`) and `getHotelInfo` (`GET /hotels/{hotelId}/info`) reusing `apiClient` (`src/api/hotels.ts`).
- Date, validation, URL query-param serialization/parsing, and INR currency formatting helpers (`src/lib/hotelSearch.ts`), including local `yyyy-MM-dd` date handling, no past check-in dates, and check-out not before check-in.
- Reusable UI components: `HotelSearchForm`, `HotelCard`, `RoomCard`, `Pagination`, and `ImageWithFallback`.
- Hotel search form on `HomePage` (`/`) navigating to `/hotels/search` with query params.
- `SearchResultsPage` (`/hotels/search`) with URL-synced search values (refresh and browser back supported), 0-indexed pagination (default page size `9`), loading skeletons, empty states, validation errors, and API error retry.
- `HotelDetailsPage` (`/hotels/:hotelId`) with photo gallery and thumbnails, amenities, contact info, room cards with INR pricing, and a disabled **Book** button on each room.
- Null-safe placeholders across hotel cards, details, and room cards when `photos`, `amenities`, or `contactInfo` (or individual fields / image URLs) are missing or fail to load.
- Updated `README.md`, `docs/api.md`, and `CHANGELOG.md`.

## [0.1.0] - 2026-12-29

### Added

- Initialized StayEase frontend with React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router v7, Axios, and Lucide icons.
- Configured Vite dev server on port `5173` (`strictPort: true`) proxying `/api` to `http://localhost:9091` with no path rewrite (`vite.config.ts`).
- Added Axios API client (`src/api/client.ts`) with `baseURL: '/api/v1'`, `withCredentials: true`, response envelope unwrapping (`{ timeStamp, data, error }`), and `ApiRequestError` normalization.
- Implemented strict in-memory access token store (`src/lib/tokenStore.ts`) without `localStorage` or `sessionStorage`.
- Implemented request interceptor preventing the `Authorization` header from being sent to `/auth/*` endpoints.
- Implemented single-flight `POST /auth/refresh` (no body) for session restoration on page load and one-time retry on HTTP `401` for non-`/auth/*` requests.
- Implemented base64url JWT decoding and `"roles"` claim parsing (`src/lib/jwt.ts`) for bracketed strings such as `"[HOTEL_MANAGER]"` and `"[GUEST]"`.
- Implemented API service modules for `POST /auth/signup`, `POST /auth/login`, `POST /auth/refresh` (`src/api/auth.ts`), and `GET /users/profile` (`src/api/users.ts`).
- Added `AuthProvider` (`src/context/AuthContext.tsx`), `authContextObject.ts`, and `useAuth` hook (`src/context/useAuth.ts`).
- Added `Navbar`, `ProtectedRoute`, `BrandLogo`, and `Alert` components.
- Added pages: placeholder home (`/`), signup (`/signup`), login (`/login`), and protected profile (`/profile`).
- Added `README.md`, `docs/api.md`, and `CHANGELOG.md`.
