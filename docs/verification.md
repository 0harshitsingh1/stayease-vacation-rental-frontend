# StayEase Full Project Verification Report

**Date:** 2026-12-30  
**Mode:** Read-only verification (no application code or backend modified)  
**Target URLs:** Frontend `http://localhost:5173` · Backend `http://localhost:9091/api/v1`  
**Security note:** All passwords, access tokens, and cookies are hidden/redacted in this report. Temporary test credential files (`verify_state.json`) were deleted immediately after verification.

---

## 1. Automated Frontend Checks

Command: `npm run lint && npx tsc --noEmit -p tsconfig.app.json && npm run build`

| Check | Status | Actual Output |
| --- | --- | --- |
| Lint (`eslint .`) | **PASS** | Exit code `0`, 0 errors, 0 warnings |
| Type check (`npx tsc --noEmit -p tsconfig.app.json`) | **PASS** | Exit code `0`, 0 errors |
| Production build (`tsc -b && vite build`) | **PASS** | Exit code `0`, built in `2.47s`, 2,444 modules transformed, 56 emitted assets (`jspdf.es.min-*.js` and `jspdf.plugin.autotable-*.js` code-split as lazy chunks; Vite advisory for `index-B60D7bVF.js 561.03 kB > 500 kB`) |

---

## 2. Live API Verification (`http://localhost:9091/api/v1`)

All tests used freshly created timestamped test accounts (`verify_guest_1798613651@example.com` id `6`, `verify_mgr_1798613651@example.com` id `7`), test hotel **#11** (`TEST Verify Hotel 3651`, city `VerifyCity3651`), and 5-room type **#10** (`Standard Test Room`, `basePrice: 2000`, `totalCount: 5`, `capacity: 2`).

| Test | Status | How Checked | Actual Response / Result |
| --- | --- | --- | --- |
| Signup as `GUEST` | **PASS** | Live `POST /auth/signup` | `HTTP 201` · `{ id: 6, name: "Verify Guest", email: "verify_guest_1798613651@example.com", gender: null, dateOfBirth: null }` |
| Signup as `HOTEL_MANAGER` | **PASS** | Live `POST /auth/signup` | `HTTP 201` · `{ id: 7, name: "Verify Manager", email: "verify_mgr_1798613651@example.com", gender: null, dateOfBirth: null }` |
| Signup with `roles: "ADMIN"` rejected | **PASS** | Live `POST /auth/signup` | `HTTP 403` · `{"message": "Admin accounts cannot be created through signup", "status": "403 FORBIDDEN", "subError": null}` |
| Login (`GUEST`) | **PASS** | Live `POST /auth/login` | `HTTP 200` · `accessToken` present (`<REDACTED>`), `Set-Cookie: refreshToken=<REDACTED>; HttpOnly` |
| Refresh before logout | **PASS** | Live `POST /auth/refresh` (with cookie jar, no `Authorization`) | `HTTP 200` · new `accessToken` present (`<REDACTED>`) |
| Logout (`GUEST`) | **PASS** | Live `POST /auth/logout` (with cookie jar, no `Authorization`) | `HTTP 204` · `Set-Cookie: refreshToken=<REDACTED>; Expires=Thu, 01 Jan 1970 00:00:10 GMT; HttpOnly`; cookie removed from jar |
| Refresh after logout with updated cookies | **PASS** | Live `POST /auth/refresh` (updated cookie jar) | `HTTP 401` · `{"message": "Refresh token not found inside the Cookies", "status": "401 UNAUTHORIZED", "subError": null}`, no token returned |
| Manager creates test hotel | **PASS** | Live `POST /admin/hotels` | `HTTP 201` · `hotel_id=11`, `city=VerifyCity3651`, `active=true` |
| Manager creates 5-room type | **PASS** | Live `POST /admin/hotels/11/rooms` | `HTTP 201` · `room_id=10`, `totalCount=5`, `basePrice=2000` |
| Guest searches hotel | **PASS** (functional) / **FAIL** (security below) | Live `POST /hotels/search` | `HTTP 200` · `totalElements=1`, matched hotel `#11` (`TEST Verify Hotel 3651`), `price=2000.0` |
| Guest views hotel details | **PASS** | Live `GET /hotels/11/info` | `HTTP 200` · returned `TEST Verify Hotel 3651`, `rooms_count=1`, no password keys |
| 1-night ordinary booking (`2027-02-10 → 2027-02-11`, 1 room) | **PASS** | Live `POST /bookings/init` + `GET /users/myBookings` | Booking `#35`: `HTTP 200` · `status=RESERVED`, `charges.length=1`, `basePrice=2000.0`, `surgeCharge=0.0`, `occupancyCharge=0.0`, `urgencyCharge=0.0`, `holidayCharge=0.0`, `total=2000.0`, `amount=2000.0` (`sum × rooms = 2000.0`, match `true`) |
| 1-night Republic Day holiday booking (`2027-01-26 → 2027-01-27`, 2 rooms) | **PASS** | Live `POST /bookings/init` + `GET /users/myBookings` | Booking `#36`: `HTTP 200` · `status=RESERVED`, `charges.length=1`, `basePrice=2000.0`, `surgeCharge=0.0`, `occupancyCharge=0.0`, `urgencyCharge=0.0`, `holidayCharge=500.0` (`+25%`), `total=2500.0`, `amount=5000.0` (`sum × rooms = 5000.0`, match `true`) |
| Guest calls to `/admin/**` blocked | **PASS** | Live `GET` as `GUEST` | All 4 returned `HTTP 403` `{"message": "Access Denied", "status": "403 FORBIDDEN", "subError": null}`: `/admin/hotels`, `/admin/hotels/11`, `/admin/hotels/11/bookings`, `/admin/hotels/11/reports?startDate=2026-12-01&endDate=2027-01-01` |
| Public/API responses contain no passwords | **FAIL** | Recursive JSON key scan on all live responses | **`POST /hotels/search` leaked `data.content[0].hotel.owner.password`** — confirmed non-empty string starting with `$2` (bcrypt hash, value NOT printed), alongside full Spring Security `User` fields (`accountNonExpired`, `accountNonLocked`, `authorities`, `credentialsNonExpired`, `dateOfBirth`, `email`, `enabled`, `gender`, `id`, `name`, `password`, `roles`, `username`). All other tested endpoints (`signup`, `login`, `profile`, `hotel info`, `myBookings`, `admin hotels/rooms/bookings`) had **0** password keys. |
| Manager bookings list | **PASS** | Live `GET /admin/hotels/11/bookings` | `HTTP 200` · returned 2 bookings (`#35` `RESERVED` `2000.0`, `#36` `RESERVED` `5000.0`) |
| Manager reports | **PASS** | Live `GET /admin/hotels/11/reports?startDate=2026-12-01&endDate=2027-01-01` | `HTTP 200` · `{"bookingCount": 0, "totalCount": 0, "avgRevenue": 0}` (0 confirmed bookings yet) |
| Unpaid booking expires after >12 minutes | **PASS** | Live wait (`13.27` min) + `POST /bookings/{id}/status` + `GET /users/myBookings` + `GET /admin/hotels/11/bookings` | `HTTP 200` · `#35` → `EXPIRED`, `#36` → `EXPIRED` across status endpoint, guest `myBookings`, and manager bookings list |

---

## 3. Code-Only Audit (Bill, PDF, Route Protection, Expiry, Error Handling)

*Note: Items below are verified by reading source code and prior sample PDF generation, not by interactive browser clicking.*

| Area | Status | How Checked | Findings |
| --- | --- | --- | --- |
| Booking Bill (`src/lib/bookingBill.ts`, `src/components/BookingBillModal.tsx`) | **PASS (code read only)** | Read code | Single-column 5-section order (**Header**, **Booked by** beside **Hotel**, **Stay details**, **Visitor details** table, **Bill details** table with `Description`, `Why it applies`, `Amount`). Multiplies per-room charges by `roomsCount`; displays `Limited rooms charge` (`"Price rises when more than half the rooms are booked"`), `Last-minute (+15%)` (`"Applies to stays on the booking day or the next day"`), `Holiday (+25%)` (`"Applies on public holidays (+25%)"`, hidden when zero), negative `Demand adjustment` as discount, one-line summary, compounding note, rounding mismatch warning (`> 0.05`), and fixed footer outside scroll body. Portaled to `document.body`. |
| PDF Export (`src/lib/bookingBillPdf.ts`, `src/lib/billLogo.ts`) | **PASS (code read + sample PDFs inspected earlier)** | Read code + prior generated A4 PDFs | `jspdf` and `jspdf-autotable` dynamically imported only on click (`StayEase-Bill-{id}.pdf`, A4 selectable text, `INR` formatting, single-source vector logo, repeated table headers, `Page X of Y`, `CANCELLED` banner + centered watermark without claiming refund completion). Offered only for `CONFIRMED` and `CANCELLED`. |
| Route Protection (`src/App.tsx`, `src/components/ProtectedRoute.tsx`, `src/components/ManagerRoute.tsx`) | **PASS (code read only)** | Read code | Unauthenticated users on `/bookings/:bookingId`, `/payments/*`, `/my-bookings`, `/profile`, `/manager/*` redirect to `/login`. `GUEST` users on `/manager/*` see `403` screen; Manager links hidden in `Navbar` and `Footer`. Unknown routes render `NotFoundPage`. Note: `HOTEL_MANAGER` can still book rooms (Airbnb-style behavior). |
| Expired Booking Status (`src/lib/bookingTimer.ts`, `src/pages/BookingCheckoutPage.tsx`, `src/pages/PaymentFailurePage.tsx`, `src/pages/MyBookingsPage.tsx`) | **PASS (code read only)** | Read code | `useBookingCountdown` enforces 10-minute hold from `createdAt`; checkout highlights last 2 minutes and blocks submission on expiry; failure page disables retry when expired; `MyBookingsPage` groups `EXPIRED` under **Cancelled** tab with neutral `Expired` badge and hides PDF download. Minor note: `PaymentSuccessPage` only distinguishes `CONFIRMED` vs `pending` after 30s (does not surface `EXPIRED` as a distinct terminal message). |
| Error Handling (`src/api/client.ts`, `src/components/ErrorBoundary.tsx`) | **PASS (code read only)** | Read code | Unwraps `{ timeStamp, data, error }` envelopes into `ApiRequestError`; single-flight `401` refresh with `_retry` guard (no infinite loops); never attaches `Authorization` to `/auth/*`; top-level `ErrorBoundary` catches render errors with reload recovery and logs `console.error` only when `import.meta.env.DEV`. |

---

## 4. Manual Tests Required (Not Executed)

Real payments, cancellations, and live browser UI checks were intentionally skipped or blocked (no real payments requested; Chrome DevTools remote debugging unavailable):

- **Stripe Checkout & Payment Flow:** Completing a real/test-mode Stripe checkout redirect, verifying `/payments/success` polling transitions to `CONFIRMED`, and verifying `/payments/failure` cancel/retry flow before and after 10 minutes.
- **Booking Cancellation & Refund Request:** Clicking **Cancel booking** on a `CONFIRMED` booking, confirming the modal, verifying `POST /bookings/{id}/cancel` (`204`), toast feedback, list reload, and that `CANCELLED` bill/PDF clearly marks `CANCELLED` without claiming refund completion.
- **Visual Layout & Responsive Browser Check (`375px`, `768px`, `1440px`):** Home sunset scroll & 4s destinations slideshow auto-advance, solid search card & fuzzy city dropdown, search results one-line sticky summary & **Filter & sort**, My Bookings 4-tab mobile layout, Bill modal centering & zero horizontal scroll, and light/dark mode contrast.
- **Browser Cookie Persistence on Refresh:** Confirming the browser stays logged out after pressing **Log out** and reloading `http://localhost:5173`.
- **In-Browser PDF Download Click:** Clicking **Download PDF** on a `CONFIRMED` and a `CANCELLED` booking in `/my-bookings` to confirm file download triggers cleanly and opens with selectable text.

---

## 5. Summary

- **PASS:** Lint, type check, build; `GUEST` / `HOTEL_MANAGER` signup, `ADMIN` signup rejected (`403`); login, refresh, logout (`204`), refresh after logout rejected (`401`); hotel & 5-room creation, search, hotel info; 1-night `charges.length === 1` and `amount === sum(charge.total) × rooms`; `holidayCharge` `500.0` (`+25%`) on `2027-01-26` vs `0.0` on `2027-02-10`; `GUEST` blocked from `/admin/**` (`403`); manager bookings & reports; unpaid bookings `#35` and `#36` automatically became `EXPIRED` after `13.27` minutes; code audit items (bill, PDF, route protection, expiry, error handling).
- **FAIL (Critical Backend Issue):** `POST /hotels/search` leaks `hotel.owner.password` (bcrypt hash) and full Spring Security `User` fields publicly. Fix on the backend with a DTO / `@JsonIgnore` (do not modify frontend to hide this server leak).
- **MANUAL / NOT TESTED:** Real payments, cancellations, live browser cookie persistence, in-browser PDF click, and responsive visual layout at `375px`, `768px`, and `1440px`.
