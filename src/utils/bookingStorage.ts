import type { StoredBookingSnapshot } from '../types/booking';

const PENDING_BOOKING_ID_KEY = 'stayease_pending_booking_id';
const PENDING_BOOKING_SNAPSHOT_KEY = 'stayease_pending_booking_snapshot';

export function savePendingBookingId(bookingId: number): void {
  try {
    sessionStorage.setItem(PENDING_BOOKING_ID_KEY, String(bookingId));
  } catch {
    // Ignore storage quota/availability errors gracefully.
  }
}

export function getPendingBookingId(): number | null {
  try {
    const raw = sessionStorage.getItem(PENDING_BOOKING_ID_KEY);
    if (!raw || !/^\d+$/.test(raw)) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function clearPendingBookingId(): void {
  try {
    sessionStorage.removeItem(PENDING_BOOKING_ID_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function savePendingBookingSnapshot(
  snapshot: StoredBookingSnapshot,
): void {
  try {
    sessionStorage.setItem(
      PENDING_BOOKING_SNAPSHOT_KEY,
      JSON.stringify(snapshot),
    );
  } catch {
    // Ignore storage quota/availability errors gracefully.
  }
}

export function getPendingBookingSnapshot(
  expectedBookingId?: number | null,
): StoredBookingSnapshot | null {
  try {
    const raw = sessionStorage.getItem(PENDING_BOOKING_SNAPSHOT_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as StoredBookingSnapshot;
    if (!parsed?.booking || typeof parsed.booking.id !== 'number') {
      return null;
    }
    if (
      expectedBookingId !== undefined &&
      expectedBookingId !== null &&
      parsed.booking.id !== expectedBookingId
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingBookingSnapshot(): void {
  try {
    sessionStorage.removeItem(PENDING_BOOKING_SNAPSHOT_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function clearPendingBooking(): void {
  clearPendingBookingId();
  clearPendingBookingSnapshot();
}
