import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, MapPinOff } from 'lucide-react';

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="w-full rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-8 se-shadow-soft sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--se-brand-soft)] text-[var(--se-brand)]">
          <MapPinOff className="h-8 w-8" aria-hidden="true" />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--se-brand)]">
          404 · Page not found
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--se-text-muted)]">
          The link you followed may be outdated or moved. Head back home or
          search available stays across our destinations.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="btn-press inline-flex items-center gap-2 rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
          <Link
            to="/hotels/search"
            className="btn-press inline-flex items-center gap-2 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore stays
          </Link>
        </div>
      </div>
    </main>
  );
}
