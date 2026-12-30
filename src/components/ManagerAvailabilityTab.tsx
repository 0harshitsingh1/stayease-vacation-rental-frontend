import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { CalendarDays, Loader2, Lock, RefreshCw } from 'lucide-react';
import { getRoomInventory, updateRoomInventory } from '../api/adminHotels';
import { useToast } from '../context/useToast';
import {
  addDaysToDateString,
  formatInr,
  getTodayDateString,
  isValidDateString,
} from '../lib/hotelSearch';
import type {
  RoomInventoryItem,
  UpdateRoomInventoryRequest,
} from '../types/admin';
import { ApiRequestError } from '../types/api';
import type { Room } from '../types/hotel';
import { Alert } from './Alert';
import { Badge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { Input } from './Input';
import { Pagination } from './Pagination';
import { Skeleton } from './Skeleton';

interface ManagerAvailabilityTabProps {
  rooms: Room[];
}

const INVENTORY_PAGE_SIZE = 14;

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

function formatShortDate(dateStr: string): string {
  if (!isValidDateString(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${d} ${MONTHS_SHORT[date.getMonth()]} ${y}`;
}

export function ManagerAvailabilityTab({ rooms }: ManagerAvailabilityTabProps) {
  const { showToast } = useToast();
  const today = getTodayDateString();

  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(
    () => rooms[0]?.id ?? null,
  );
  const [inventory, setInventory] = useState<RoomInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  // Update date range form
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(() => addDaysToDateString(today, 6));
  const [surgeFactor, setSurgeFactor] = useState('1.0');
  const [closed, setClosed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [pendingClosePayload, setPendingClosePayload] =
    useState<UpdateRoomInventoryRequest | null>(null);
  const [closeModalError, setCloseModalError] = useState<string | null>(null);
  const updateInFlightRef = useRef(false);

  // Keep selected room valid if rooms list changes
  useEffect(() => {
    if (rooms.length === 0) {
      setSelectedRoomId(null);
      return;
    }
    if (
      selectedRoomId === null ||
      !rooms.some((r) => r.id === selectedRoomId)
    ) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms, selectedRoomId]);

  const loadInventory = useCallback(
    async (roomId: number, signal?: { cancelled: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getRoomInventory(roomId);
        if (!signal?.cancelled) {
          const sorted = [...(Array.isArray(data) ? data : [])].sort((a, b) =>
            a.date.localeCompare(b.date),
          );
          setInventory(sorted);
          setCurrentPage(0);
        }
      } catch (err) {
        if (!signal?.cancelled) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : 'Failed to load room availability.',
          );
          setInventory([]);
        }
      } finally {
        if (!signal?.cancelled) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (selectedRoomId === null) {
      setInventory([]);
      return;
    }
    const signal = { cancelled: false };
    void loadInventory(selectedRoomId, signal);
    return () => {
      signal.cancelled = true;
    };
  }, [selectedRoomId, loadInventory]);

  const totalPages = Math.max(
    1,
    Math.ceil(inventory.length / INVENTORY_PAGE_SIZE),
  );
  const pageItems = useMemo(() => {
    const start = currentPage * INVENTORY_PAGE_SIZE;
    return inventory.slice(start, start + INVENTORY_PAGE_SIZE);
  }, [inventory, currentPage]);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) ?? null;

  async function applyInventoryUpdate(
    payload: UpdateRoomInventoryRequest,
    fromConfirmModal: boolean,
  ) {
    if (selectedRoomId === null || updateInFlightRef.current) return;
    updateInFlightRef.current = true;
    setIsUpdating(true);
    setFormError(null);
    setCloseModalError(null);

    try {
      await updateRoomInventory(selectedRoomId, payload);
      setPendingClosePayload(null);
      showToast(
        payload.closed
          ? `Closed ${formatShortDate(payload.startDate)} → ${formatShortDate(payload.endDate)}.`
          : `Updated availability for ${formatShortDate(payload.startDate)} → ${formatShortDate(payload.endDate)}.`,
        'success',
      );
      await loadInventory(selectedRoomId);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Failed to update availability.';
      if (fromConfirmModal) {
        setCloseModalError(message);
      } else {
        setFormError(message);
      }
      showToast(message, 'error');
    } finally {
      updateInFlightRef.current = false;
      setIsUpdating(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedRoomId === null) return;

    const parsedSurge = Number(surgeFactor);
    if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
      setFormError('Please enter valid start and end dates.');
      return;
    }
    if (endDate < startDate) {
      setFormError('End date cannot be before start date.');
      return;
    }
    if (!Number.isFinite(parsedSurge) || parsedSurge <= 0) {
      setFormError('Surge factor must be a number greater than 0 (e.g. 1.0).');
      return;
    }

    const payload: UpdateRoomInventoryRequest = {
      startDate,
      endDate,
      surgeFactor: parsedSurge,
      closed,
    };

    if (closed) {
      setCloseModalError(null);
      setPendingClosePayload(payload);
      return;
    }

    void applyInventoryUpdate(payload, false);
  }

  if (rooms.length === 0) {
    return (
      <Card
        padding="lg"
        className="flex flex-col items-center border-dashed py-14 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
          <CalendarDays className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="font-display mt-3 text-xl font-bold text-[var(--se-text)]">
          No rooms available to configure
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-[var(--se-text-muted)]">
          Add at least one room in the Rooms tab before managing date-by-date
          pricing and availability.
        </p>
      </Card>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl">
            Availability &amp; pricing
          </h2>
          <p className="mt-1 text-sm text-[var(--se-text-muted)]">
            Inspect daily inventory and update surge multipliers or open/close
            dates.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2.5">
          <div>
            <label
              htmlFor="availability-room-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]"
            >
              Room type
            </label>
            <select
              id="availability-room-select"
              value={selectedRoomId ?? ''}
              onChange={(event) => setSelectedRoomId(Number(event.target.value))}
              className="mt-1 min-h-[44px] rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-2.5 text-base font-semibold text-[var(--se-text)] focus:border-[var(--se-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20 md:text-sm"
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.type} (base {formatInr(room.basePrice)})
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="secondary"
            disabled={isLoading || selectedRoomId === null}
            onClick={() =>
              selectedRoomId !== null && void loadInventory(selectedRoomId)
            }
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Update Date Range Form */}
      <Card padding="lg">
        <h3 className="font-display text-lg font-bold text-[var(--se-text)]">
          Update date range
          {selectedRoom ? ` · ${selectedRoom.type}` : ''}
        </h3>
        <p className="mt-1 text-xs text-[var(--se-text-muted)]">
          All four fields (start date, end date, surge factor, and closed status)
          are sent on every update.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.85fr_0.85fr_auto] lg:items-end"
          noValidate
        >
          <Input
            id="inv-start-date"
            label="Start date"
            type="date"
            value={startDate}
            disabled={isUpdating}
            onChange={(event) => {
              setStartDate(event.target.value);
              if (formError) setFormError(null);
            }}
          />
          <Input
            id="inv-end-date"
            label="End date"
            type="date"
            value={endDate}
            min={startDate}
            disabled={isUpdating}
            onChange={(event) => {
              setEndDate(event.target.value);
              if (formError) setFormError(null);
            }}
          />
          <Input
            id="inv-surge"
            label="Surge factor"
            type="number"
            min="0.1"
            step="0.1"
            value={surgeFactor}
            disabled={isUpdating}
            className="tabular-nums"
            onChange={(event) => {
              setSurgeFactor(event.target.value);
              if (formError) setFormError(null);
            }}
          />
          <div>
            <label
              htmlFor="inv-status"
              className="block text-xs font-semibold text-[var(--se-text)]"
            >
              Date status
            </label>
            <select
              id="inv-status"
              value={closed ? 'closed' : 'open'}
              disabled={isUpdating}
              onChange={(event) => setClosed(event.target.value === 'closed')}
              className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-2.5 text-base font-medium text-[var(--se-text)] focus:border-[var(--se-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20 md:text-sm"
            >
              <option value="open">Open for booking</option>
              <option value="closed">Closed (block dates)</option>
            </select>
          </div>
          <Button
            type="submit"
            variant={closed ? 'danger' : 'primary'}
            disabled={isUpdating}
            className="w-full lg:w-auto"
          >
            {isUpdating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Updating...
              </>
            ) : closed ? (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Close dates
              </>
            ) : (
              'Update range'
            )}
          </Button>
        </form>

        {formError && (
          <div className="mt-4">
            <Alert variant="error">{formError}</Alert>
          </div>
        )}
      </Card>

      {/* Inventory Table */}
      {isLoading && (
        <Card padding="lg" aria-busy="true" aria-label="Loading availability">
          <div className="space-y-3">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </Card>
      )}

      {!isLoading && error && (
        <Card padding="lg" className="space-y-4">
          <Alert variant="error">{error}</Alert>
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                selectedRoomId !== null && void loadInventory(selectedRoomId)
              }
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {!isLoading && !error && inventory.length === 0 && (
        <Card
          padding="lg"
          className="flex flex-col items-center border-dashed py-14 text-center"
        >
          <p className="font-display text-xl font-bold text-[var(--se-text)]">
            No inventory dates found
          </p>
          <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
            This room does not have any inventory records yet.
          </p>
        </Card>
      )}

      {!isLoading && !error && inventory.length > 0 && (
        <div className="space-y-5">
          {/* Desktop / Tablet Table */}
          <Card padding="none" className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--se-border)] bg-[var(--se-surface-soft)] text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Date
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Booked
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Reserved
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Total
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Surge
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Price
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--se-border)]">
                  {pageItems.map((row) => (
                    <tr
                      key={row.id}
                      className="transition hover:bg-[var(--se-surface-soft)]/60"
                    >
                      <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-semibold text-[var(--se-text)]">
                        {formatShortDate(row.date)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge variant={row.closed ? 'danger' : 'success'}>
                          {row.closed ? 'Closed' : 'Open'}
                        </Badge>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right text-[var(--se-text)]">
                        {row.bookedCount}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right text-[var(--se-text)]">
                        {row.reservedCount}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right text-[var(--se-text)]">
                        {row.totalCount}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right text-[var(--se-text-muted)]">
                        ×{Number(row.surgeFactor).toFixed(2)}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right font-semibold text-[var(--se-text)]">
                        {formatInr(row.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {pageItems.map((row) => (
              <Card key={row.id} padding="md" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="tabular-nums text-sm font-bold text-[var(--se-text)]">
                    {formatShortDate(row.date)}
                  </p>
                  <Badge variant={row.closed ? 'danger' : 'success'}>
                    {row.closed ? 'Closed' : 'Open'}
                  </Badge>
                </div>
                <dl className="grid grid-cols-3 gap-2 border-t border-[var(--se-border)] pt-2.5 text-xs">
                  <div>
                    <dt className="text-[var(--se-text-muted)]">Booked</dt>
                    <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                      {row.bookedCount} / {row.totalCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--se-text-muted)]">Reserved</dt>
                    <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                      {row.reservedCount}
                    </dd>
                  </div>
                  <div className="text-right">
                    <dt className="text-[var(--se-text-muted)]">
                      ×{Number(row.surgeFactor).toFixed(2)}
                    </dt>
                    <dd className="tabular-nums font-bold text-[var(--se-text)]">
                      {formatInr(row.price)}
                    </dd>
                  </div>
                </dl>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setCurrentPage(page)}
            />
          )}
        </div>
      )}

      {pendingClosePayload && (
        <ConfirmDeleteModal
          title="Close selected dates?"
          description={`Are you sure you want to close ${formatShortDate(pendingClosePayload.startDate)} → ${formatShortDate(pendingClosePayload.endDate)}${selectedRoom ? ` for "${selectedRoom.type}"` : ''}? Guests will not be able to book this room during closed dates (surge factor ×${pendingClosePayload.surgeFactor.toFixed(2)}).`}
          confirmLabel="Close dates"
          isDeleting={isUpdating}
          error={closeModalError}
          onClose={() => {
            if (!isUpdating) {
              setPendingClosePayload(null);
              setCloseModalError(null);
            }
          }}
          onConfirm={() => void applyInventoryUpdate(pendingClosePayload, true)}
        />
      )}
    </section>
  );
}
