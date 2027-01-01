import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Download, Loader2, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import {
  STAYEASE_BRAND_NAME,
  STAYEASE_LOGO_PRIMARY_HEX,
  STAYEASE_LOGO_VIEWBOX,
} from '../../utils/billLogo';
import {
  type BillCustomerInfo,
  buildBillBreakdown,
  canDownloadBillPdf,
  COMPOUNDING_NOTE,
  formatBillDate,
  formatBillDateTime,
  formatBillStatusLabel,
  formatBillSummaryLine,
  formatGuestGender,
  formatInrExact,
  formatShortBillDate,
} from '../../utils/bookingBill';
import { downloadBookingBillPdf } from '../../utils/bookingBillPdf';
import type { MyBookingItem } from '../../types/booking';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

const BADGE_VARIANT_BY_STATUS: Record<
  string,
  'success' | 'warning' | 'danger' | 'neutral' | 'brand'
> = {
  CONFIRMED: 'success',
  PAYMENT_PENDING: 'warning',
  GUEST_ADDED: 'brand',
  RESERVED: 'brand',
  CANCELLED: 'danger',
  EXPIRED: 'neutral',
};

function StayEaseBillLogoMark() {
  return (
    <svg
      width="36"
      height="36"
      viewBox={STAYEASE_LOGO_VIEWBOX}
      aria-hidden="true"
      className="h-9 w-9 shrink-0"
    >
      <rect width="40" height="40" rx="9" fill={STAYEASE_LOGO_PRIMARY_HEX} />
      <path
        d="M9 20 L20 10.5 L31 20"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 18.5 V29 H27 V18.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="18" y="22.5" width="4" height="6.5" fill="#FFF1C9" />
    </svg>
  );
}

interface BookingBillModalProps {
  booking: MyBookingItem;
  customer?: BillCustomerInfo | null;
  onClose: () => void;
}

export function BookingBillModal({
  booking,
  customer,
  onClose,
}: BookingBillModalProps) {
  const { showToast } = useToast();
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose);
  const prefersReducedMotion = useReducedMotion();
  const [isDownloading, setIsDownloading] = useState(false);
  const downloadInFlightRef = useRef(false);

  const normalizedStatus = (booking.bookingStatus ?? '').toUpperCase();
  const badgeVariant = BADGE_VARIANT_BY_STATUS[normalizedStatus] ?? 'neutral';
  const isCancelled = normalizedStatus === 'CANCELLED';
  const allowDownload = canDownloadBillPdf(normalizedStatus);

  const customerName = customer?.name?.trim() || '';
  const customerEmail = customer?.email?.trim() || '';
  const contact = booking.hotelContactInfo;
  const hotelCity = booking.hotelCity?.trim() || '';
  const hotelAddress = contact?.address?.trim() || '';
  const hotelPhone = contact?.phoneNumber?.trim() || '';
  const hotelEmail = contact?.email?.trim() || '';

  const guests = booking.guests?.filter((guest) => guest?.name?.trim()) ?? [];
  const breakdown = buildBillBreakdown(
    booking.charges,
    booking.roomsCount,
    booking.amount,
  );

  async function handleDownloadPdf() {
    if (!allowDownload || downloadInFlightRef.current) {
      return;
    }
    downloadInFlightRef.current = true;
    setIsDownloading(true);
    try {
      await downloadBookingBillPdf(booking, customer);
      showToast(`Downloaded StayEase-Bill-${booking.id}.pdf`, 'success');
    } catch {
      showToast('Failed to generate PDF bill. Please try again.', 'error');
    } finally {
      downloadInFlightRef.current = false;
      setIsDownloading(false);
    }
  }

  return createPortal(
    <motion.div
      data-lenis-prevent
      initial={prefersReducedMotion ? undefined : { opacity: 0 }}
      animate={prefersReducedMotion ? undefined : { opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-4 print:static print:bg-transparent print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-bill-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={
          prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }
        }
        animate={
          prefersReducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="se-bill-printable flex max-h-[min(90dvh,720px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] shadow-2xl focus:outline-none print:max-h-none print:border-0 print:bg-white print:text-slate-900"
      >
        {/* 1. HEADER: logo, StayEase, "Booking Bill", booking #, booked date & status */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--se-border)] px-4 py-3.5 sm:px-6 print:border-slate-200">
          <div className="flex min-w-0 items-start gap-3">
            <StayEaseBillLogoMark />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-lg font-extrabold text-[var(--se-text)] print:text-slate-900">
                  {STAYEASE_BRAND_NAME}
                </span>
                <h2
                  id="booking-bill-modal-title"
                  className="text-sm font-semibold text-[var(--se-text-muted)] print:text-slate-600"
                >
                  Booking Bill
                </h2>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="tabular-nums font-bold text-[var(--se-text)] print:text-slate-900">
                  Booking #{booking.id}
                </span>
                <Badge variant={badgeVariant}>
                  {formatBillStatusLabel(normalizedStatus || 'UNKNOWN')}
                </Badge>
                {booking.createdAt && (
                  <span className="text-[var(--se-text-muted)] print:text-slate-500">
                    Booked {formatBillDateTime(booking.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bill"
            className="se-bill-no-print flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--se-text-muted)] transition hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable single-column body (footer is a flex sibling, so Grand total NEVER covers content) */}
        <div
          data-lenis-prevent
          className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6"
        >
          {isCancelled && (
            <div
              role="note"
              className="flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200 print:border-red-300 print:bg-red-50 print:text-red-800"
            >
              <span className="font-bold uppercase tracking-wide">
                Cancelled
              </span>
              <span>This booking has been cancelled.</span>
            </div>
          )}

          {/* 2. "Booked by" beside "Hotel" */}
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            {(customerName || customerEmail) && (
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-brand-text)] print:text-rose-600">
                  Booked by
                </h3>
                {customerName && (
                  <p className="mt-1 font-semibold text-[var(--se-text)] wrap-anywhere print:text-slate-900">
                    {customerName}
                  </p>
                )}
                {customerEmail && (
                  <p className="text-[var(--se-text-muted)] wrap-anywhere print:text-slate-600">
                    {customerEmail}
                  </p>
                )}
              </div>
            )}

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-brand-text)] print:text-rose-600">
                Hotel
              </h3>
              <p className="mt-1 font-semibold text-[var(--se-text)] wrap-anywhere print:text-slate-900">
                {booking.hotelName}
              </p>
              {hotelCity && (
                <p className="text-[var(--se-text-muted)] print:text-slate-600">
                  {hotelCity}
                </p>
              )}
              {hotelAddress && (
                <p className="text-[var(--se-text-muted)] wrap-anywhere print:text-slate-600">
                  {hotelAddress}
                </p>
              )}
              {hotelPhone && (
                <p className="tabular-nums text-[var(--se-text-muted)] print:text-slate-600">
                  {hotelPhone}
                </p>
              )}
              {hotelEmail && (
                <p className="text-[var(--se-text-muted)] wrap-anywhere print:text-slate-600">
                  {hotelEmail}
                </p>
              )}
            </div>
          </div>

          {/* 3. Stay details */}
          <section className="border-t border-[var(--se-border)] pt-4 print:border-slate-200">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-brand-text)] print:text-rose-600">
              Stay details
            </h3>
            <dl className="mt-2 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              <div className="flex justify-between gap-3 sm:justify-start">
                <dt className="text-[var(--se-text-muted)] print:text-slate-500">
                  Room type
                </dt>
                <dd className="font-medium text-[var(--se-text)] print:text-slate-900">
                  {booking.roomType}
                </dd>
              </div>
              {booking.roomCapacity ? (
                <div className="flex justify-between gap-3 sm:justify-start">
                  <dt className="text-[var(--se-text-muted)] print:text-slate-500">
                    Capacity
                  </dt>
                  <dd className="tabular-nums font-medium text-[var(--se-text)] print:text-slate-900">
                    {booking.roomCapacity}{' '}
                    {booking.roomCapacity === 1 ? 'guest' : 'guests'} / room
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3 sm:justify-start">
                <dt className="text-[var(--se-text-muted)] print:text-slate-500">
                  Check-in
                </dt>
                <dd className="tabular-nums font-medium text-[var(--se-text)] print:text-slate-900">
                  {formatBillDate(booking.checkInDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 sm:justify-start">
                <dt className="text-[var(--se-text-muted)] print:text-slate-500">
                  Check-out
                </dt>
                <dd className="tabular-nums font-medium text-[var(--se-text)] print:text-slate-900">
                  {formatBillDate(booking.checkOutDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 sm:justify-start">
                <dt className="text-[var(--se-text-muted)] print:text-slate-500">
                  Rooms
                </dt>
                <dd className="tabular-nums font-medium text-[var(--se-text)] print:text-slate-900">
                  {booking.roomsCount}{' '}
                  {booking.roomsCount === 1 ? 'room' : 'rooms'}
                </dd>
              </div>
            </dl>
          </section>

          {/* 4. "Visitor details" table: No., Name, Gender, Age */}
          {guests.length > 0 && (
            <section className="border-t border-[var(--se-border)] pt-4 print:border-slate-200">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-brand-text)] print:text-rose-600">
                Visitor details
              </h3>
              <table className="mt-2 w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--se-border)] bg-[var(--se-surface-soft)] text-xs font-semibold text-[var(--se-text-muted)] print:border-slate-300 print:bg-slate-100 print:text-slate-700">
                    <th className="w-10 py-2 pl-2.5 pr-1 text-center">No.</th>
                    <th className="px-2 py-2">Name</th>
                    <th className="px-2 py-2">Gender</th>
                    <th className="w-14 py-2 pl-1 pr-2.5 text-right">Age</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--se-border)] print:divide-slate-200">
                  {guests.map((guest, index) => (
                    <tr
                      key={`${guest.name}-${index}`}
                      className="text-[var(--se-text)] print:text-slate-900"
                    >
                      <td className="tabular-nums py-2 pl-2.5 pr-1 text-center text-xs text-[var(--se-text-muted)]">
                        {index + 1}
                      </td>
                      <td className="px-2 py-2 font-medium wrap-anywhere">
                        {guest.name}
                      </td>
                      <td className="px-2 py-2 text-[var(--se-text-muted)] print:text-slate-700">
                        {formatGuestGender(guest.gander)}
                      </td>
                      <td className="tabular-nums py-2 pl-1 pr-2.5 text-right">
                        {Number.isFinite(guest.age) && guest.age > 0
                          ? guest.age
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 5. "Bill details" table: Description | Why it applies | Amount */}
          <section className="border-t border-[var(--se-border)] pt-4 print:border-slate-200">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-brand-text)] print:text-rose-600">
              Bill details
            </h3>

            {breakdown ? (
              <>
                <p className="mt-2 text-sm font-medium leading-6 text-[var(--se-text)] print:text-slate-900">
                  {formatBillSummaryLine(breakdown, formatInrExact)}
                </p>

                {/* Mobile vertical layout (explanation directly under charge name, zero sideways scroll) */}
                <div className="mt-3 divide-y divide-[var(--se-border)] text-sm sm:hidden print:hidden">
                  <div className="bg-[var(--se-surface-soft)] px-2.5 py-2">
                    <p className="font-bold text-[var(--se-text)]">Room price</p>
                    <p className="text-xs text-[var(--se-text-muted)]">
                      Price of the room for each night
                    </p>
                  </div>

                  {breakdown.roomLines.map((line, idx) => (
                    <div
                      key={`${line.stayDate}-${idx}`}
                      className="flex items-start justify-between gap-3 py-2.5 pl-3"
                    >
                      <div className="min-w-0">
                        <p className="tabular-nums font-medium text-[var(--se-text)]">
                          {formatBillDate(line.stayDate)}
                        </p>
                        <p className="text-xs text-[var(--se-text-muted)]">
                          {line.roomsCount}{' '}
                          {line.roomsCount === 1 ? 'room' : 'rooms'} ×{' '}
                          {formatInrExact(line.perRoomPrice)}
                        </p>
                      </div>
                      <span className="tabular-nums shrink-0 font-medium text-[var(--se-text)]">
                        {formatInrExact(line.amount)}
                      </span>
                    </div>
                  ))}

                  <div className="flex items-start justify-between gap-3 bg-[var(--se-surface-soft)]/70 px-2.5 py-2.5 font-semibold">
                    <div>
                      <p className="text-[var(--se-text)]">
                        Room price subtotal
                      </p>
                      <p className="text-xs font-normal text-[var(--se-text-muted)]">
                        All nights combined
                      </p>
                    </div>
                    <span className="tabular-nums shrink-0 text-[var(--se-text)]">
                      {formatInrExact(breakdown.roomPriceSubtotal)}
                    </span>
                  </div>

                  <div className="bg-[var(--se-surface-soft)] px-2.5 py-2">
                    <p className="font-bold text-[var(--se-text)]">
                      Additional charges
                    </p>
                  </div>

                  {breakdown.additionalCharges.map((item) => {
                    const isZero = Math.abs(item.amount) <= 0.0001;
                    const appliedDates = item.datesApplied
                      .map((d) => formatShortBillDate(d))
                      .join(', ');
                    return (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-3 py-2.5 pl-3"
                      >
                        <div className="min-w-0">
                          <p
                            className={`font-medium ${
                              item.isDiscount
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-[var(--se-text)]'
                            }`}
                          >
                            {item.label}
                          </p>
                          <p
                            className={`text-xs ${
                              isZero
                                ? 'italic text-[var(--se-text-muted)]'
                                : 'text-[var(--se-text-muted)]'
                            }`}
                          >
                            {isZero
                              ? 'Not applied'
                              : appliedDates
                                ? `${item.explanation} (Dates: ${appliedDates})`
                                : item.explanation}
                          </p>
                        </div>
                        <span
                          className={`tabular-nums shrink-0 font-medium ${
                            item.isDiscount
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-[var(--se-text)]'
                          }`}
                        >
                          {item.isDiscount
                            ? `-${formatInrExact(Math.abs(item.amount))}`
                            : formatInrExact(item.amount)}
                        </span>
                      </div>
                    );
                  })}

                  <div className="flex items-start justify-between gap-3 bg-[var(--se-surface-soft)]/70 px-2.5 py-2.5 font-semibold">
                    <div>
                      <p className="text-[var(--se-text)]">
                        Additional charges total
                      </p>
                      <p className="text-xs font-normal text-[var(--se-text-muted)]">
                        Combined hotel and dynamic adjustments
                      </p>
                    </div>
                    <span className="tabular-nums shrink-0 text-[var(--se-text)]">
                      {breakdown.additionalChargesTotal < -0.0001
                        ? `-${formatInrExact(Math.abs(breakdown.additionalChargesTotal))}`
                        : formatInrExact(breakdown.additionalChargesTotal)}
                    </span>
                  </div>
                </div>

                {/* Desktop & Print 3-column table */}
                <table className="mt-3 hidden w-full border-collapse text-sm sm:table print:table">
                  <thead>
                    <tr className="border-b border-[var(--se-border)] bg-[var(--se-surface-soft)] text-xs font-semibold text-[var(--se-text-muted)] print:border-slate-300 print:bg-slate-100 print:text-slate-700">
                      <th className="py-2 pl-2.5 pr-2 text-left">
                        Description
                      </th>
                      <th className="px-2 py-2 text-left">Why it applies</th>
                      <th className="py-2 pl-2 pr-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--se-border)] print:divide-slate-200">
                    <tr className="bg-[var(--se-surface-soft)]/70 print:bg-slate-50">
                      <td className="py-1.5 pl-2.5 pr-2 text-xs font-bold text-[var(--se-text)] print:text-slate-900">
                        Room price
                      </td>
                      <td
                        colSpan={2}
                        className="px-2 py-1.5 text-xs text-[var(--se-text-muted)] print:text-slate-600"
                      >
                        Price of the room for each night
                      </td>
                    </tr>

                    {breakdown.roomLines.map((line, idx) => (
                      <tr
                        key={`${line.stayDate}-${idx}`}
                        className="text-[var(--se-text)] print:text-slate-900"
                      >
                        <td className="tabular-nums py-2 pl-5 pr-2 font-medium">
                          {formatBillDate(line.stayDate)}
                        </td>
                        <td className="px-2 py-2 text-xs text-[var(--se-text-muted)] print:text-slate-600">
                          {line.roomsCount}{' '}
                          {line.roomsCount === 1 ? 'room' : 'rooms'} ×{' '}
                          {formatInrExact(line.perRoomPrice)}
                        </td>
                        <td className="tabular-nums whitespace-nowrap py-2 pl-2 pr-2.5 text-right">
                          {formatInrExact(line.amount)}
                        </td>
                      </tr>
                    ))}

                    <tr className="bg-[var(--se-surface-soft)]/50 font-semibold text-[var(--se-text)] print:bg-slate-50 print:text-slate-900">
                      <td className="py-2 pl-2.5 pr-2">Room price subtotal</td>
                      <td className="px-2 py-2 text-xs font-normal text-[var(--se-text-muted)] print:text-slate-600">
                        All nights combined
                      </td>
                      <td className="tabular-nums whitespace-nowrap py-2 pl-2 pr-2.5 text-right">
                        {formatInrExact(breakdown.roomPriceSubtotal)}
                      </td>
                    </tr>

                    <tr className="bg-[var(--se-surface-soft)]/70 print:bg-slate-50">
                      <td
                        colSpan={3}
                        className="px-2.5 py-1.5 text-xs font-bold text-[var(--se-text)] print:text-slate-900"
                      >
                        Additional charges
                      </td>
                    </tr>

                    {breakdown.additionalCharges.map((item) => {
                      const isZero = Math.abs(item.amount) <= 0.0001;
                      const appliedDates = item.datesApplied
                        .map((d) => formatShortBillDate(d))
                        .join(', ');
                      return (
                        <tr
                          key={item.key}
                          className="text-[var(--se-text)] print:text-slate-900"
                        >
                          <td
                            className={`py-2 pl-5 pr-2 font-medium ${
                              item.isDiscount
                                ? 'text-emerald-700 dark:text-emerald-400 print:text-emerald-800'
                                : ''
                            }`}
                          >
                            {item.label}
                          </td>
                          <td
                            className={`px-2 py-2 text-xs text-[var(--se-text-muted)] print:text-slate-600 ${
                              isZero ? 'italic' : ''
                            }`}
                          >
                            {isZero
                              ? 'Not applied'
                              : appliedDates
                                ? `${item.explanation} (Dates: ${appliedDates})`
                                : item.explanation}
                          </td>
                          <td
                            className={`tabular-nums whitespace-nowrap py-2 pl-2 pr-2.5 text-right ${
                              item.isDiscount
                                ? 'text-emerald-700 dark:text-emerald-400 print:text-emerald-800'
                                : ''
                            }`}
                          >
                            {item.isDiscount
                              ? `-${formatInrExact(Math.abs(item.amount))}`
                              : formatInrExact(item.amount)}
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="bg-[var(--se-surface-soft)]/50 font-semibold text-[var(--se-text)] print:bg-slate-50 print:text-slate-900">
                      <td className="py-2 pl-2.5 pr-2">
                        Additional charges total
                      </td>
                      <td className="px-2 py-2 text-xs font-normal text-[var(--se-text-muted)] print:text-slate-600">
                        Combined hotel and dynamic adjustments
                      </td>
                      <td className="tabular-nums whitespace-nowrap py-2 pl-2 pr-2.5 text-right">
                        {breakdown.additionalChargesTotal < -0.0001
                          ? `-${formatInrExact(Math.abs(breakdown.additionalChargesTotal))}`
                          : formatInrExact(breakdown.additionalChargesTotal)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <p className="mt-2.5 text-xs italic text-[var(--se-text-muted)] print:text-slate-600">
                  {COMPOUNDING_NOTE}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-[var(--se-text-muted)] print:text-slate-600">
                Detailed charge breakdown is unavailable for this booking.
              </p>
            )}

            {/* Rounding mismatch warning (never force numbers to match) */}
            {breakdown?.hasMismatch && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200 print:border-amber-300 print:bg-amber-50 print:text-amber-900"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  Itemized total ({formatInrExact(breakdown.computedTotal)})
                  differs from the recorded booking amount (
                  {formatInrExact(breakdown.bookingAmount)}). Grand total shows
                  the recorded booking amount.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Footer outside scrollable body: Grand total never covers content */}
        <div className="shrink-0 border-t border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-3.5 sm:px-6 print:border-slate-300 print:bg-white">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <span className="text-sm font-bold text-[var(--se-text)] print:text-slate-900">
                Grand total
              </span>
              <span className="block text-xs text-[var(--se-text-muted)] print:text-slate-600">
                Total for all rooms and nights
              </span>
            </div>
            <span className="font-display tabular-nums text-2xl font-extrabold text-[var(--se-text)] print:text-slate-900">
              {formatInrExact(booking.amount)}
            </span>
          </div>

          <div
            className={`se-bill-no-print mt-3 gap-2.5 ${
              allowDownload ? 'grid grid-cols-2' : 'flex justify-end'
            }`}
          >
            {allowDownload && (
              <Button
                type="button"
                variant="secondary"
                disabled={isDownloading}
                onClick={() => void handleDownloadPdf()}
                className="min-h-[44px]"
              >
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                {isDownloading ? 'Preparing...' : 'Download PDF'}
              </Button>
            )}
            <Button
              type="button"
              variant="primary"
              onClick={onClose}
              className={`min-h-[44px] ${allowDownload ? '' : 'px-8'}`}
            >
              Close
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
