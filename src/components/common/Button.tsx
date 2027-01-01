import {
  useCallback,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--se-brand-cta)] text-white shadow-sm hover:bg-[var(--se-brand-hover)] focus-visible:ring-[var(--se-brand)]',
  secondary:
    'border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] focus-visible:ring-[var(--se-brand)]',
  ghost:
    'bg-transparent text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] focus-visible:ring-[var(--se-brand)]',
  danger:
    'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-500',
  inverse:
    'bg-white text-[#0f172a] shadow-sm hover:bg-[#faf7f5] focus-visible:ring-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (!prefersReduced && !rest.disabled) {
        const button = event.currentTarget;
        const rect = button.getBoundingClientRect();
        const diameter = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'se-ripple-dot';
        ripple.style.width = `${diameter}px`;
        ripple.style.height = `${diameter}px`;
        ripple.style.left = `${event.clientX - rect.left - diameter / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - diameter / 2}px`;
        button.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 340);
      }

      onClick?.(event);
    },
    [onClick, rest.disabled],
  );

  return (
    <button
      {...rest}
      onClick={handleClick}
      className={`btn-press inline-flex items-center justify-center gap-2 rounded-xl font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)] disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </button>
  );
}
