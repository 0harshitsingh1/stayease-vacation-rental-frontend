import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { hasHotelManagerRole } from '../../utils/jwt';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';

export function ManagerRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isInitializing, roles } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[var(--se-text-muted)]">
        <Loader2
          className="h-6 w-6 animate-spin text-[var(--se-brand)]"
          aria-hidden="true"
        />
        <p className="text-sm font-medium">Restoring your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasHotelManagerRole(roles)) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
        <main className="se-container flex justify-center py-16">
          <Card padding="lg" className="w-full max-w-lg text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
              <ShieldAlert className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="mt-4">
              <Badge variant="danger">403 · Access restricted</Badge>
            </div>
            <h1 className="font-display mt-3 text-3xl font-bold text-[var(--se-text)]">
              Hotel Manager access required
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              Your account does not have the <code>HOTEL_MANAGER</code> role
              needed to manage properties and rooms.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/"
                className="btn-press rounded-xl bg-[var(--se-brand-cta)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
              >
                Back to home
              </Link>
              <Link
                to="/profile"
                className="btn-press rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
              >
                View profile
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return <>{children}</>;
}
