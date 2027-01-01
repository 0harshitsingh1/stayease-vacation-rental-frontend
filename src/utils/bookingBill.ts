import type { BookingChargeLine } from '../types/booking';
import { formatDisplayDate } from './hotelSearch';

const inrTwoDecimals = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberTwoDecimals = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an amount for on-screen bills with two decimals (e.g. "₹3,593.75").
 */
export function formatInrExact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return inrTwoDecimals.format(safe);
}

/**
 * Formats an amount for PDF output with ASCII "INR" prefix and two decimals
 * (e.g. "INR 3,593.75") because default PDF fonts cannot render the ₹ glyph.
 */
export function formatPdfInr(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `INR ${numberTwoDecimals.format(safe)}`;
}

export function formatBillDate(dateStr: string): string {
  return formatDisplayDate(dateStr, { includeYear: true });
}

export function formatShortBillDate(dateStr: string): string {
  return formatDisplayDate(dateStr);
}

export function formatBillDateTime(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }
  return new Date(parsed).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatBillStatusLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatGuestGender(gander: string): string {
  if (!gander) return '—';
  return gander.charAt(0).toUpperCase() + gander.slice(1).toLowerCase();
}

export function canDownloadBillPdf(status: string): boolean {
  const upper = (status ?? '').toUpperCase();
  return upper === 'CONFIRMED' || upper === 'CANCELLED';
}

export interface BillCustomerInfo {
  name?: string | null;
  email?: string | null;
}

export interface RoomPriceLine {
  stayDate: string;
  perRoomPrice: number;
  roomsCount: number;
  amount: number;
}

export interface AdditionalChargeLine {
  key: 'surgeCharge' | 'occupancyCharge' | 'urgencyCharge' | 'holidayCharge';
  label: string;
  explanation: string;
  datesApplied: string[];
  amount: number;
  isDiscount: boolean;
}

export interface BillBreakdown {
  nightsCount: number;
  roomsCount: number;
  roomLines: RoomPriceLine[];
  roomPriceSubtotal: number;
  additionalCharges: AdditionalChargeLine[];
  additionalChargesTotal: number;
  computedTotal: number;
  bookingAmount: number;
  hasMismatch: boolean;
}

// Ordered to match compounding explanation (each percentage applies after earlier charges)
const ADDITIONAL_CHARGE_DEFS: {
  key: AdditionalChargeLine['key'];
  label: string;
  explanation: string;
}[] = [
  {
    key: 'surgeCharge',
    label: 'Demand adjustment',
    explanation: 'Price change set by the hotel for these dates',
  },
  {
    key: 'occupancyCharge',
    label: 'Limited rooms charge',
    explanation: 'Price rises when more than half the rooms are booked',
  },
  {
    key: 'urgencyCharge',
    label: 'Last-minute (+15%)',
    explanation: 'Applies to stays on the booking day or the next day',
  },
  {
    key: 'holidayCharge',
    label: 'Holiday (+25%)',
    explanation: 'Applies on public holidays (+25%)',
  },
];

/** Tolerance above which a difference between computed total and booking.amount triggers a warning */
const ROUNDING_TOLERANCE = 0.05;

/**
 * Builds the plain-language Bill details breakdown.
 * Every API charge line is per room, so each value is multiplied by roomsCount.
 * Stored booking.amount is never modified; mismatches beyond rounding are flagged.
 */
export function buildBillBreakdown(
  charges: BookingChargeLine[] | null | undefined,
  roomsCount: number,
  bookingAmount: number,
): BillBreakdown | null {
  if (!charges || charges.length === 0) {
    return null;
  }

  const safeRooms = Math.max(1, Number(roomsCount) || 1);
  const safeBookingAmount = Number(bookingAmount) || 0;

  const roomLines: RoomPriceLine[] = charges.map((row) => {
    const perRoom = Number(row.basePrice) || 0;
    return {
      stayDate: row.stayDate,
      perRoomPrice: perRoom,
      roomsCount: safeRooms,
      amount: perRoom * safeRooms,
    };
  });

  const roomPriceSubtotal = roomLines.reduce((sum, line) => sum + line.amount, 0);

  const additionalCharges: AdditionalChargeLine[] = [];
  for (const def of ADDITIONAL_CHARGE_DEFS) {
    let totalForType = 0;
    const datesApplied: string[] = [];

    for (const row of charges) {
      const perRoomVal = Number(row[def.key]) || 0;
      if (Math.abs(perRoomVal) > 0.0001) {
        totalForType += perRoomVal * safeRooms;
        datesApplied.push(row.stayDate);
      }
    }

    // Show Holiday charge only when non-zero (older bookings)
    if (def.key === 'holidayCharge' && Math.abs(totalForType) <= 0.0001) {
      continue;
    }

    const isDiscount = def.key === 'surgeCharge' && totalForType < -0.0001;

    additionalCharges.push({
      key: def.key,
      label: isDiscount ? 'Demand adjustment (discount)' : def.label,
      explanation: isDiscount
        ? 'Discount set by the hotel for these dates'
        : def.explanation,
      datesApplied,
      amount: totalForType,
      isDiscount,
    });
  }

  const additionalChargesTotal = additionalCharges.reduce(
    (sum, item) => sum + item.amount,
    0,
  );
  const computedTotal = roomPriceSubtotal + additionalChargesTotal;
  const hasMismatch =
    Math.abs(computedTotal - safeBookingAmount) > ROUNDING_TOLERANCE;

  return {
    nightsCount: roomLines.length,
    roomsCount: safeRooms,
    roomLines,
    roomPriceSubtotal,
    additionalCharges,
    additionalChargesTotal,
    computedTotal,
    bookingAmount: safeBookingAmount,
    hasMismatch,
  };
}

export function formatBillSummaryLine(
  breakdown: BillBreakdown,
  formatMoney: (amount: number) => string,
): string {
  const nightsLabel = `${breakdown.nightsCount} ${breakdown.nightsCount === 1 ? 'night' : 'nights'}`;
  const roomsLabel = `${breakdown.roomsCount} ${breakdown.roomsCount === 1 ? 'room' : 'rooms'}`;
  const extraPart =
    breakdown.additionalChargesTotal < -0.0001
      ? `discount ${formatMoney(Math.abs(breakdown.additionalChargesTotal))}`
      : `extra charges ${formatMoney(breakdown.additionalChargesTotal)}`;
  const sign = breakdown.additionalChargesTotal < -0.0001 ? '-' : '+';

  return `${nightsLabel} × ${roomsLabel} · Room price ${formatMoney(breakdown.roomPriceSubtotal)} ${sign} ${extraPart} = ${formatMoney(breakdown.bookingAmount)}`;
}

export const COMPOUNDING_NOTE =
  'Each percentage is applied to the price after the earlier charges.';
