import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number; // 0-indexed
  totalPages: number;
  onPageChange: (page: number) => void;
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const pages: (number | 'ellipsis')[] = [0];

  const start = Math.max(1, currentPage - 1);
  const end = Math.min(totalPages - 2, currentPage + 1);

  if (start > 1) {
    pages.push('ellipsis');
  }

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (end < totalPages - 2) {
    pages.push('ellipsis');
  }

  pages.push(totalPages - 1);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav
      aria-label="Search results pagination"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 0}
        className="btn-press inline-flex items-center gap-1 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </button>

      <div className="flex items-center gap-1">
        {pages.map((entry, index) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              className="px-2 text-sm text-[var(--se-text-muted)]"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === currentPage ? 'page' : undefined}
              className={`btn-press flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                entry === currentPage
                  ? 'bg-[var(--se-brand)] text-white shadow-sm'
                  : 'text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
              }`}
            >
              {entry + 1}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages - 1}
        className="btn-press inline-flex items-center gap-1 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
