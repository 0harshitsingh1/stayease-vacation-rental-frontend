import type { HotelSearchRequest } from '../types/hotel';
import { normalizeCityName } from './citySearch';

export const DEFAULT_PAGE_SIZE = 9;
export const DEFAULT_ROOM_COUNT = 1;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Formats "yyyy-MM-dd" as "Wed, 30 Dec" (never raw ISO strings in UI).
 */
export function formatDisplayDate(
  dateStr: string,
  options?: { includeYear?: boolean },
): string {
  if (!isValidDateString(dateStr)) {
    return dateStr;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const base = `${WEEKDAYS_SHORT[date.getDay()]}, ${day} ${MONTHS_SHORT[date.getMonth()]}`;
  return options?.includeYear ? `${base} ${year}` : base;
}

/**
 * Compact date range summary for sticky bars: "30-31 Dec" or "30 Dec - 2 Jan".
 */
export function formatCompactDateRange(
  startDate: string,
  endDate: string,
): string {
  if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
    return `${startDate} - ${endDate}`;
  }
  const [y1, m1, d1] = startDate.split('-').map(Number);
  const [y2, m2, d2] = endDate.split('-').map(Number);
  if (y1 === y2 && m1 === m2) {
    return `${d1}-${d2} ${MONTHS_SHORT[m1 - 1]}`;
  }
  return `${d1} ${MONTHS_SHORT[m1 - 1]} - ${d2} ${MONTHS_SHORT[m2 - 1]}`;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatInr(amount: number): string {
  return inrFormatter.format(amount);
}

/**
 * Returns today's date in the user's local timezone as "yyyy-MM-dd".
 */
export function getTodayDateString(): string {
  const now = new Date();
  return formatDateLocal(now);
}

export function addDaysToDateString(dateStr: string, days: number): string {
  if (!isValidDateString(dateStr)) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return formatDateLocal(date);
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return formatDateLocal(date);
}

function formatDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export interface HotelSearchValidationInput {
  city: string;
  startDate: string;
  endDate: string;
  roomCount: number;
}

export function validateHotelSearch(
  input: HotelSearchValidationInput,
): string | null {
  const today = getTodayDateString();

  if (!input.city.trim()) {
    return 'Please enter a city to search.';
  }

  if (!input.startDate || !isValidDateString(input.startDate)) {
    return 'Please select a valid check-in date.';
  }

  if (input.startDate < today) {
    return 'Check-in date cannot be in the past.';
  }

  if (!input.endDate || !isValidDateString(input.endDate)) {
    return 'Please select a valid check-out date.';
  }

  if (input.endDate < input.startDate) {
    return 'Check-out date cannot be before the check-in date.';
  }

  if (!Number.isInteger(input.roomCount) || input.roomCount < 1) {
    return 'Rooms must be at least 1.';
  }

  return null;
}

export function buildSearchQueryParams(
  params: HotelSearchRequest,
): URLSearchParams {
  const searchParams = new URLSearchParams();
  searchParams.set('city', normalizeCityName(params.city));
  searchParams.set('startDate', params.startDate);
  searchParams.set('endDate', params.endDate);
  searchParams.set('roomCount', String(params.roomCount));
  searchParams.set('page', String(params.page));
  searchParams.set('size', String(params.size));
  return searchParams;
}

export function parseSearchQueryParams(searchParams: URLSearchParams): {
  params: HotelSearchRequest | null;
  error: string | null;
  hasAnyParam: boolean;
} {
  const rawCity = searchParams.get('city') ?? '';
  const rawStartDate = searchParams.get('startDate') ?? '';
  const rawEndDate = searchParams.get('endDate') ?? '';
  const rawRoomCount = searchParams.get('roomCount');
  const rawPage = searchParams.get('page');
  const rawSize = searchParams.get('size');

  const hasAnyParam = Boolean(
    rawCity || rawStartDate || rawEndDate || rawRoomCount || rawPage || rawSize,
  );

  if (!hasAnyParam) {
    return { params: null, error: null, hasAnyParam: false };
  }

  const roomCount = rawRoomCount !== null ? Number(rawRoomCount) : DEFAULT_ROOM_COUNT;
  const page = rawPage !== null ? Number(rawPage) : 0;
  const size = rawSize !== null ? Number(rawSize) : DEFAULT_PAGE_SIZE;

  const validationError = validateHotelSearch({
    city: rawCity,
    startDate: rawStartDate,
    endDate: rawEndDate,
    roomCount,
  });

  if (validationError) {
    return { params: null, error: validationError, hasAnyParam: true };
  }

  const normalizedPage =
    Number.isInteger(page) && page >= 0 ? page : 0;
  const normalizedSize =
    Number.isInteger(size) && size >= 1 && size <= 50 ? size : DEFAULT_PAGE_SIZE;

  return {
    params: {
      city: normalizeCityName(rawCity),
      startDate: rawStartDate,
      endDate: rawEndDate,
      roomCount,
      page: normalizedPage,
      size: normalizedSize,
    },
    error: null,
    hasAnyParam: true,
  };
}
