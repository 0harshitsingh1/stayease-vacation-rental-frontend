import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { DESTINATION_COLLECTIONS, HERO_DESTINATIONS } from '../../data/destinations';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface AllDestinationsModalProps {
  onClose: () => void;
  onSelectDestination: (city: string) => void;
}

export function AllDestinationsModal({
  onClose,
  onSelectDestination,
}: AllDestinationsModalProps) {
  const modalRef = useDialogFocus<HTMLDivElement>(true, onClose);

  return createPortal(
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-destinations-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        data-lenis-prevent
        className="toast-enter my-4 max-h-[min(88dvh,740px)] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-5 shadow-2xl focus:outline-none sm:p-8"
      >
        <div className="sticky -top-5 -mx-5 mb-6 flex items-start justify-between gap-4 border-b border-[var(--se-border)] bg-[var(--se-surface)]/95 px-5 pb-4 pt-5 backdrop-blur sm:-top-8 sm:-mx-8 sm:px-8 sm:pt-8">
          <div>
            <h2
              id="all-destinations-title"
              className="font-display text-2xl font-extrabold text-[var(--se-text)] sm:text-3xl"
            >
              All {HERO_DESTINATIONS.length} destinations
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              Click any place to search stays there.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close destinations gallery"
            className="btn-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text)] hover:bg-[var(--se-border)]/60"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-8">
          {DESTINATION_COLLECTIONS.map((group) => (
            <div key={group.id}>
              <h3 className="font-display mb-3.5 text-lg font-bold text-[var(--se-text)]">
                {group.label}
              </h3>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
                {group.items.map((item) => (
                  <button
                    key={`${group.id}-${item.id}`}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectDestination(item.searchCity);
                    }}
                    className="se-card group overflow-hidden rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f172a]">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.alt}
                        style={{ objectPosition: item.objectPosition }}
                        className="se-card-img h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white/90 backdrop-blur-sm">
                        {item.number}
                      </span>
                      <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-xs font-bold text-white drop-shadow">
                        {item.name}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <p className="line-clamp-2 text-[11px] leading-4 text-[var(--se-text-muted)]">
                        {item.tagline}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
