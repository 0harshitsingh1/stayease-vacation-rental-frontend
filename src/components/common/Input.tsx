import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string | null;
  leadingIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    helperText,
    error,
    leadingIcon,
    className = '',
    ...rest
  },
  ref,
) {
  const hintId = id && (error || helperText) ? `${id}-hint` : undefined;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
        >
          {leadingIcon}
          <span>{label}</span>
        </label>
      )}
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hintId}
        className={`block min-h-[44px] w-full rounded-xl border bg-[var(--se-surface)] px-4 py-2.5 text-base text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/75 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 md:text-sm ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
            : 'border-[var(--se-border)] focus:border-[var(--se-brand)] focus:ring-[var(--se-brand)]/20'
        } ${className}`}
        {...rest}
      />
      {(error || helperText) && (
        <p
          id={hintId}
          className={`mt-1.5 text-xs ${
            error
              ? 'font-medium text-red-600 dark:text-red-400'
              : 'text-[var(--se-text-muted)]'
          }`}
        >
          {error ?? helperText}
        </p>
      )}
    </div>
  );
});
