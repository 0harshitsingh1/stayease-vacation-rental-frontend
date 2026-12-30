# Known Backend Issues & Limitations

These are backend issues and API quirks observed while building the StayEase frontend. Per project rules, the backend was **not** modified and issues are documented here instead of being silently hidden.

## 1. Check-out date is currently charged

- **Affected endpoints:** `POST /api/v1/hotels/search`, `POST /api/v1/bookings/init`
- **Observed behavior:** The backend counts the stay range inclusively (`[checkInDate, checkOutDate]`), so the **check-out date itself is charged** as an extra night rather than the standard exclusive check-out convention (`[checkInDate, checkOutDate)`).
- **Frontend behavior:** StayEase **never** calculates total booking amounts in the frontend — it always displays the exact `price` and `amount` values returned by the backend so checkout matches the Stripe charge. Fixing the night calculation must happen in the backend.

## 2. Guest gender field is spelled `"gander"`

- **Affected endpoints:** `POST /api/v1/bookings/{id}/addGuests`, `GET /api/v1/users/myBookings`, `GET /api/v1/admin/hotels/{hotelId}/bookings`
- **Observed behavior:** The backend DTO spells the guest gender field as `"gander"` (`"MALE" | "FEMALE" | "OTHER"`), whereas user profile endpoints (`GET`/`PATCH /api/v1/users/profile`) spell it `"gender"`.
- **Frontend behavior:** The frontend preserves `"gander"` strictly in booking guest payloads/responses and uses `"gender"` on user profile endpoints.

## 3. Report total revenue field is named `totalCount`

- **Affected endpoint:** `GET /api/v1/admin/hotels/{hotelId}/reports?startDate=yyyy-MM-dd&endDate=yyyy-MM-dd`
- **Observed behavior:** The response object `{ bookingCount, totalCount, avgRevenue }` uses `totalCount` to hold **total revenue (INR)** rather than a record count. The date range filters by **booking creation date** (`createdAt`), not stay check-in/check-out date.
- **Frontend behavior:** `ManagerReportsTab.tsx` labels `totalCount` clearly as **Total revenue** in INR and explicitly notes that the date filter applies to booking creation date.

## 4. No single-room `GET` endpoint

- **Affected feature:** Hotel Manager room editing (`/manager/hotels/:hotelId`)
- **Observed behavior:** There is no `GET /api/v1/admin/hotels/{hotelId}/rooms/{roomId}` endpoint.
- **Frontend behavior:** The edit form is populated from the room object already loaded via `GET /api/v1/admin/hotels/{hotelId}/rooms`.

## 5. Room edits may not update existing availability rows

- **Affected endpoint:** `PUT /api/v1/admin/hotels/{hotelId}/rooms/{roomId}`
- **Observed behavior:** Changing `basePrice` or `totalCount` on an existing room via `PUT` may not automatically recalculate or update pre-existing daily inventory records.
- **Frontend behavior:** `RoomFormModal.tsx` displays an explicit notice on the edit form: *"Price or room count changes may not update existing availability."* Managers can inspect and adjust date ranges via the **Availability** tab (`PATCH /admin/inventory/rooms/{roomId}`).

## 6. Full-object replacement on `PUT` / `PATCH`

- **Affected endpoints:**
  - `PUT /api/v1/admin/hotels/{hotelId}`
  - `PUT /api/v1/admin/hotels/{hotelId}/rooms/{roomId}`
  - `PATCH /api/v1/admin/inventory/rooms/{roomId}`
- **Observed behavior:** These endpoints replace omitted/default fields instead of partially merging them.
- **Frontend behavior:** Hotel/room `PUT` calls always send the complete object (including unchanged fields and `active`). Inventory `PATCH` calls always send all four fields (`startDate`, `endDate`, `surgeFactor`, `closed`).

## 7. No server-side filtering or sorting on hotel search

- **Affected endpoint:** `POST /api/v1/hotels/search`
- **Observed behavior:** Only `city`, `startDate`, `endDate`, `roomCount`, `page`, and `size` are accepted.
- **Frontend behavior:** Price/amenity/availability filters and price/name sorting on `/hotels/search` operate strictly on the **current page** returned by the backend and are clearly labelled that way.

## 8. Roles are omitted from `GET /users/profile`

- **Affected endpoint:** `GET /api/v1/users/profile`
- **Observed behavior:** Returns `{ id, email, name, gender, dateOfBirth }` with no role list.
- **Frontend behavior:** Roles are extracted from the in-memory JWT `"roles"` claim, which the backend formats as a bracketed string (e.g. `"[HOTEL_MANAGER]"` or `"[GUEST]"`).

## 9. Nullable fields in hotel and room responses

- **Affected endpoints:** `POST /hotels/search`, `GET /hotels/{hotelId}/info`, `/admin/hotels/*`
- **Observed behavior:** `photos`, `amenities`, `contactInfo`, and individual fields inside `contactInfo` may be `null`.
- **Frontend behavior:** Handled gracefully with null checks, `"Not provided"` / `"Amenities not listed"` labels, and curated local WebP fallbacks (`src/lib/sampleImages.ts`) or a plain StayEase placeholder.

## 10. No `GET /bookings/{id}` endpoint for checkout reload

- **Affected route:** `/bookings/:bookingId`
- **Observed behavior:** If a user hard-refreshes the checkout page, there is no endpoint to fetch a single pending booking's metadata and `createdAt` outside `GET /users/myBookings`.
- **Frontend behavior:** The pending booking ID and snapshot are stored in `sessionStorage` (`stayease_pending_booking_id` / `stayease_pending_booking_snapshot`). Access tokens are never stored in `sessionStorage`. If missing on refresh, the user sees a clean recovery screen with links to explore stays or go home.
