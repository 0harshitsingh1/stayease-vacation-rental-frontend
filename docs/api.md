# API Documentation

This document lists the exact backend endpoints consumed by the StayEase frontend.

## Base Configuration

- **Backend origin**: `http://localhost:9091`
- **Context path**: `/api/v1`
- **Dev proxy**: Vite proxies `/api` to `http://localhost:9091` with **no path rewrite** (`vite.config.ts`).
- **Axios client** (`src/api/client.ts`):
  - `baseURL`: `/api/v1`
  - `withCredentials`: `true` (required for the HttpOnly `refreshToken` cookie)
- **Authorization header rule**:
  - Attached as `Authorization: Bearer <accessToken>` on non-`/auth/*` requests when an in-memory access token exists.
  - Explicitly deleted and never sent on `/auth/*` endpoints (`isAuthEndpoint`).

## Response Envelope

All backend responses follow this wrapper (`src/types/api.ts`):

```json
{
  "timeStamp": "2026-12-29T16:05:24.000Z",
  "data": {},
  "error": {
    "status": "BAD_REQUEST",
    "message": "Human-readable error message"
  }
}
```

- On success, `error` is `null` and the Axios response interceptor unwraps `response.data` to `response.data.data`.
- On failure (HTTP error status or a non-null `error` field in the envelope), the interceptor rejects with `ApiRequestError` using `error.message` and `error.status`.
- If the backend returns an HTTP error without an `error.message` field, the interceptor falls back to `axiosError.message` or `'Request failed. Please try again.'`. If no response is received, it rejects with `'Unable to reach the server. Please check that the backend is running.'`.

---

## Endpoints Used

### 1. Sign Up

- **Method & Path**: `POST /api/v1/auth/signup` (client path: `/auth/signup`)
- **Service function**: `signupUser(payload)` in `src/api/auth.ts`
- **Auth header**: Never sent
- **Request body** (`SignupRequest`):

```json
{
  "email": "user@example.com",
  "password": "secret",
  "name": "Aarav Sharma",
  "roles": "GUEST"
}
```

- `roles` is a **single string**: either `"GUEST"` or `"HOTEL_MANAGER"`.
- **Success `data`** (`UserProfile`):

```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "Aarav Sharma",
  "gender": null,
  "dateOfBirth": null
}
```

- **Frontend behavior**: On success, `SignupPage` redirects to `/login` with a confirmation message and pre-fills the email field.

---

### 2. Log In

- **Method & Path**: `POST /api/v1/auth/login` (client path: `/auth/login`)
- **Service function**: `loginUser(payload)` in `src/api/auth.ts`
- **Auth header**: Never sent
- **Request body** (`LoginRequest`):

```json
{
  "email": "user@example.com",
  "password": "secret"
}
```

- **Success `data`** (`AuthTokenResponse`):

```json
{
  "accessToken": "<jwt>"
}
```

- **Side effect**: The backend sets an HttpOnly `refreshToken` cookie (accepted via `withCredentials: true`).
- **Frontend behavior**: Stores `accessToken` in memory (`src/lib/tokenStore.ts`), parses the `roles` claim from the JWT (`src/lib/jwt.ts`), then calls `GET /users/profile`. If fetching the profile fails, the in-memory session is cleared and the error is shown.

---

### 3. Refresh Access Token

- **Method & Path**: `POST /api/v1/auth/refresh` (client path: `/auth/refresh`)
- **Service function**: `refreshAccessToken()` in `src/api/client.ts` (re-exported from `src/api/auth.ts`)
- **Auth header**: Never sent
- **Request body**: **None** (sent with `apiClient.post('/auth/refresh')` with no body argument)
- **Credentials**: Relies on the HttpOnly `refreshToken` cookie
- **Success `data`** (`AuthTokenResponse`):

```json
{
  "accessToken": "<new-jwt>"
}
```

- **Frontend behavior**:
  - Called once on initial page load in `AuthProvider` to restore the session.
  - Called automatically when any non-`/auth/*` request receives HTTP `401` (retried at most once per request via `_retry` flag).
  - Deduplicated with an in-flight `pendingRefresh` promise so concurrent `401` responses (or React StrictMode double mounts in development) trigger only a single refresh call.
  - Updates the in-memory access token and decoded JWT roles on success; clears token and user state on failure.

---

### 4. Get User Profile

- **Method & Path**: `GET /api/v1/users/profile` (client path: `/users/profile`)
- **Service function**: `getUserProfile()` in `src/api/users.ts`
- **Auth header**: `Authorization: Bearer <accessToken>`
- **Success `data`** (`UserProfile`):

```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "Aarav Sharma",
  "gender": "MALE",
  "dateOfBirth": "1998-05-14"
}
```

- **Note on roles**: This endpoint does not return the user's role. The frontend decodes the `"roles"` claim from the in-memory JWT access token (formatted by the backend as a string like `"[HOTEL_MANAGER]"` or `"[GUEST]"`).
- **401 handling**: Triggers a single `POST /auth/refresh` and retries `GET /users/profile` once.

---

### 5. Search Hotels

- **Method & Path**: `POST /api/v1/hotels/search` (client path: `/hotels/search`)
- **Service function**: `searchHotels(payload)` in `src/api/hotels.ts`
- **Auth header**: Uses `apiClient`; attaches `Bearer <accessToken>` only if an in-memory token exists.
- **Request body** (`HotelSearchRequest`):

```json
{
  "city": "Goa",
  "startDate": "2026-12-30",
  "endDate": "2027-01-02",
  "roomCount": 2,
  "page": 0,
  "size": 9
}
```

- Dates use local `yyyy-MM-dd` format. `page` starts at `0`; default `size` is `9` (`DEFAULT_PAGE_SIZE`).
- **Success `data`** (`HotelSearchResponse`):

```json
{
  "content": [
    {
      "hotel": {
        "id": 1,
        "name": "Sea Breeze Resort",
        "city": "Goa",
        "photos": ["https://example.com/photo.jpg"],
        "amenities": ["WiFi", "Pool"],
        "contactInfo": {
          "address": "123 Beach Road",
          "phoneNumber": "+91-9876543210",
          "email": "stay@seabreeze.example",
          "location": "15.2993, 74.1240"
        },
        "active": true
      },
      "price": 4500
    }
  ],
  "totalPages": 1,
  "totalElements": 1,
  "number": 0
}
```

- `price` is the average price per room per night, in **INR** (formatted via `Intl.NumberFormat('en-IN')`).
- `hotel.photos`, `hotel.amenities`, `hotel.contactInfo`, and individual fields inside `contactInfo` may be `null`; the UI displays placeholders.

---

### 6. Get Hotel Info

- **Method & Path**: `GET /api/v1/hotels/{hotelId}/info` (client path: `/hotels/${encodeURIComponent(hotelId)}/info`)
- **Service function**: `getHotelInfo(hotelId)` in `src/api/hotels.ts`
- **Auth header**: Uses `apiClient`; attaches `Bearer <accessToken>` only if an in-memory token exists.
- **Success `data`** (`HotelInfoResponse`):

```json
{
  "hotel": {
    "id": 1,
    "name": "Sea Breeze Resort",
    "city": "Goa",
    "photos": ["https://example.com/photo.jpg"],
    "amenities": ["WiFi", "Pool"],
    "contactInfo": {
      "address": "123 Beach Road",
      "phoneNumber": "+91-9876543210",
      "email": "stay@seabreeze.example",
      "location": "15.2993, 74.1240"
    },
    "active": true
  },
  "rooms": [
    {
      "id": 10,
      "type": "Deluxe King",
      "basePrice": 4200,
      "photos": ["https://example.com/room.jpg"],
      "amenities": ["AC", "Breakfast"],
      "totalCount": 5,
      "capacity": 2
    }
  ]
}
```

- `hotel.photos`, `hotel.amenities`, `hotel.contactInfo`, `room.photos`, and `room.amenities` may be `null`; the UI displays placeholders.

---

### 7. Initialize Booking

- **Method & Path**: `POST /api/v1/bookings/init` (client path: `/bookings/init`)
- **Service function**: `initBooking(payload)` in `src/api/bookings.ts`
- **Auth header**: `Authorization: Bearer <accessToken>` (login required)
- **Request body** (`BookingInitRequest`):

```json
{
  "hotelId": 1,
  "roomId": 10,
  "checkInDate": "2026-12-30",
  "checkOutDate": "2027-01-02",
  "roomsCount": 2
}
```

- **Success `data`** (`Booking`):

```json
{
  "id": 42,
  "roomsCount": 2,
  "checkInDate": "2026-12-30",
  "checkOutDate": "2027-01-02",
  "createdAt": "2026-12-29T22:21:08.000Z",
  "bookingStatus": "RESERVED",
  "guests": null,
  "amount": 25200
}
```

- **Frontend behavior**:
  - Guarded by a synchronous `useRef` lock and disabled button state to prevent duplicate bookings from double clicks.
  - Displays `amount` returned by the backend verbatim (never calculated on the frontend).
  - Booking expires **10 minutes** after `createdAt`; a live countdown is displayed on checkout and failure pages.

---

### 8. Add Guests to Booking

- **Method & Path**: `POST /api/v1/bookings/{id}/addGuests` (client path: `/bookings/${encodeURIComponent(bookingId)}/addGuests`)
- **Service function**: `addBookingGuests(bookingId, guests)` in `src/api/bookings.ts`
- **Auth header**: `Authorization: Bearer <accessToken>` (login required)
- **Request body** (`GuestInput[]` — JSON array):

```json
[
  {
    "name": "Aarav Sharma",
    "gander": "MALE",
    "age": 28
  }
]
```

- **Important field spelling**: the gender field is spelled `"gander"` in the backend (`"MALE" | "FEMALE" | "OTHER"`). The frontend preserves this exact spelling.
- **Frontend behavior**: Called before `POST /bookings/{id}/payments`. Once saved, the UI tracks `guestsSaved` so retrying payment does not re-send duplicate guests.

---

### 9. Initiate Booking Payment

- **Method & Path**: `POST /api/v1/bookings/{id}/payments` (client path: `/bookings/${encodeURIComponent(bookingId)}/payments`)
- **Service function**: `initiateBookingPayment(bookingId)` in `src/api/bookings.ts`
- **Auth header**: `Authorization: Bearer <accessToken>` (login required)
- **Request body**: **None** (no body argument)
- **Success `data`** (`BookingPaymentSessionResponse`):

```json
{
  "sessionUrl": "https://checkout.stripe.com/..."
}
```

- **Frontend behavior**: Saves the booking ID (and booking snapshot) to `sessionStorage` before redirecting the browser via `window.location.assign(sessionUrl)`. Also used for **Retry payment** on `/payments/failure` when the booking has not expired.

---

### 10. Check Booking Status

- **Method & Path**: `POST /api/v1/bookings/{id}/status` (client path: `/bookings/${encodeURIComponent(bookingId)}/status`)
- **Service function**: `getBookingStatus(bookingId)` in `src/api/bookings.ts`
- **Auth header**: `Authorization: Bearer <accessToken>` (login required)
- **Request body**: **None** (no body argument)
- **Success `data`** (`BookingStatusResponse`):

```json
{
  "status": "CONFIRMED"
}
```

- **Frontend behavior**: Called by `PaymentSuccessPage` (`/payments/success`) using the booking ID from `sessionStorage`. Polls every **2 seconds** for up to **30 seconds** until `status` is `"CONFIRMED"`. Otherwise, shows that confirmation is still pending with a manual **Check again** button.

---

### 11. Get My Bookings

- **Method & Path**: `GET /api/v1/users/myBookings` (client path: `/users/myBookings`)
- **Service function**: `getMyBookings()` in `src/api/users.ts`
- **Auth header**: `Authorization: Bearer <accessToken>` (login required)
- **Success `data`** (`MyBookingItem[]`):

```json
[
  {
    "id": 42,
    "hotelName": "Sea Breeze Resort",
    "roomType": "Deluxe King",
    "roomsCount": 2,
    "checkInDate": "2026-12-30",
    "checkOutDate": "2027-01-02",
    "createdAt": "2026-12-29T22:21:08.000Z",
    "bookingStatus": "CONFIRMED",
    "guests": [
      {
        "name": "Aarav Sharma",
        "gander": "MALE",
        "age": 28
      }
    ],
    "amount": 25200
  }
]
```

- Supported `bookingStatus` values: `RESERVED`, `GUEST_ADDED`, `PAYMENT_PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`.
- **Frontend behavior**: `MyBookingsPage` (`/my-bookings`) sorts items newest first by `createdAt` (falling back to `id` descending), displays status badges and INR amounts, and handles loading, empty, and error states.

---

### 12. Cancel Booking

- **Method & Path**: `POST /api/v1/bookings/{id}/cancel` (client path: `/bookings/${encodeURIComponent(bookingId)}/cancel`)
- **Service function**: `cancelBooking(bookingId)` in `src/api/bookings.ts`
- **Auth header**: `Authorization: Bearer <accessToken>` (login required)
- **Request body**: **None** (no body argument)
- **Success response**: HTTP `204 No Content` (empty body; passed through untouched by the Axios envelope interceptor).
- **Eligibility**: Only `CONFIRMED` bookings can be cancelled.
- **Frontend behavior**: `CancelBookingModal` warns that a refund will be requested, disables controls with a `useRef` lock while cancelling, shows a confirmation notice, and reloads `GET /users/myBookings` on success.

---

## Known Backend Limitations

- **No logout endpoint**: Logging out in the frontend only clears the in-memory access token and React state (`AuthContext.logout`). The HttpOnly `refreshToken` cookie remains in the browser until it expires, so reloading the page may restore the session via `POST /auth/refresh`.
- **Guest field spelling**: `POST /bookings/{id}/addGuests` expects `"gander"` instead of `"gender"`.
