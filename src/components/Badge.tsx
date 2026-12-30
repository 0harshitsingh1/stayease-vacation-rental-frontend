import type { ReactNode } from 'react';

type BadgeVariant =
  | 'brand'
  | 'glass'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  brand:
    'bg-[var(--se-brand-soft)] text-[var(--se-brand-text)] ring-1 ring-[var(--se-brand)]/20',
  glass:
    'bg-[#0f172a]/55 text-[#ffd5dc] ring-1 ring-white/25 backdrop-blur-sm',
  neutral:
    'bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] ring-1 ring-[var(--se-border)]',
  success:
    'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800/60',
  warning:
    'bg-amber-50 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-700/60',
  danger:
    'bg-red-50 text-red-800 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-200 dark:ring-red-800/60',
};

export function Badge({
  variant = 'neutral',
  className = '',
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
