import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastVariant } from '../../context/toastContextObject';
import { useToast } from '../../hooks/useToast';

const TOAST_STYLES: Record<ToastVariant, string> = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/90 dark:text-emerald-100',
  error:
    'border-red-200 bg-red-50 text-red-900 dark:border-red-800/70 dark:bg-red-950/90 dark:text-red-100',
  info: 'border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)]',
};

const TOAST_ICONS: Record<ToastVariant, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();
  const statusToasts = toasts.filter((toast) => toast.variant !== 'error');
  const errorToasts = toasts.filter((toast) => toast.variant === 'error');

  // Keep live regions permanently mounted before the first toast so screen
  // readers reliably announce incoming polite status and assertive errors.
  return (
    <div className="pointer-events-none fixed bottom-24 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 md:bottom-5 md:right-5">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="false"
        className="flex flex-col gap-2.5"
      >
        {statusToasts.map((toast) => {
          const Icon = TOAST_ICONS[toast.variant];
          return (
            <div
              key={toast.id}
              className={`toast-enter pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur ${TOAST_STYLES[toast.variant]}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 leading-5">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-full p-0.5 opacity-70 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="false"
        className="flex flex-col gap-2.5"
      >
        {errorToasts.map((toast) => {
          const Icon = TOAST_ICONS[toast.variant];
          return (
            <div
              key={toast.id}
              className={`toast-enter pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur ${TOAST_STYLES[toast.variant]}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 leading-5">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss error notification"
                className="rounded-full p-0.5 opacity-70 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
