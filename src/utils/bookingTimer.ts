import { useEffect, useState } from 'react';

export const BOOKING_EXPIRY_MINUTES = 10;
export const BOOKING_EXPIRY_MS = BOOKING_EXPIRY_MINUTES * 60 * 1000;

export function getBookingExpiresAtMs(createdAt?: string | null): number | null {
  if (!createdAt) {
    return null;
  }
  const createdMs = Date.parse(createdAt);
  if (Number.isNaN(createdMs)) {
    return null;
  }
  return createdMs + BOOKING_EXPIRY_MS;
}

export function formatCountdown(remainingMs: number): string {
  const clampedSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(clampedSeconds / 60);
  const seconds = clampedSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function useBookingCountdown(createdAt?: string | null): {
  remainingMs: number | null;
  isExpired: boolean;
  formatted: string | null;
} {
  const expiresAtMs = getBookingExpiresAtMs(createdAt);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (expiresAtMs === null) {
      return;
    }

    setNowMs(Date.now());
    if (Date.now() >= expiresAtMs) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= expiresAtMs) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [expiresAtMs]);

  if (expiresAtMs === null) {
    return { remainingMs: null, isExpired: false, formatted: null };
  }

  const remainingMs = Math.max(0, expiresAtMs - nowMs);
  return {
    remainingMs,
    isExpired: remainingMs <= 0,
    formatted: formatCountdown(remainingMs),
  };
}
