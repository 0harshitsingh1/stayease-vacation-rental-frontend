import { useState, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { getAmenityIcon } from '../../utils/amenityIcons';
import { Button } from './Button';
import { ImageWithFallback } from './ImageWithFallback';

interface MultiValueListInputProps {
  id: string;
  label: string;
  placeholder: string;
  values: string[];
  onChange: (nextValues: string[]) => void;
  mode: 'urls' | 'amenities';
  helperText?: string;
  disabled?: boolean;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function MultiValueListInput({
  id,
  label,
  placeholder,
  values,
  onChange,
  mode,
  helperText,
  disabled = false,
}: MultiValueListInputProps) {
  const [draft, setDraft] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  function addDraft() {
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }

    if (mode === 'urls' && !isValidHttpUrl(trimmed)) {
      setInputError('Enter a valid http:// or https:// image URL.');
      return;
    }

    if (values.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setInputError(
        mode === 'urls'
          ? 'This photo URL is already added.'
          : 'This amenity is already added.',
      );
      return;
    }

    onChange([...values, trimmed]);
    setDraft('');
    setInputError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addDraft();
    }
  }

  function removeAt(index: number) {
    onChange(values.filter((_, i) => i !== index));
  }

  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]"
      >
        {label}
      </label>

      <div className="flex gap-2">
        <input
          id={id}
          type={mode === 'urls' ? 'url' : 'text'}
          value={draft}
          disabled={disabled}
          onChange={(event) => {
            setDraft(event.target.value);
            if (inputError) setInputError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-invalid={Boolean(inputError)}
          aria-describedby={
            inputError ? errorId : helperText ? helperId : undefined
          }
          className={`block min-h-[44px] min-w-0 flex-1 rounded-xl border bg-[var(--se-surface)] px-3.5 py-2.5 text-base text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:outline-none focus:ring-2 disabled:opacity-60 md:text-sm ${
            inputError
              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
              : 'border-[var(--se-border)] focus:border-[var(--se-brand)] focus:ring-[var(--se-brand)]/20'
          }`}
        />
        <Button
          type="button"
          variant="secondary"
          disabled={disabled || !draft.trim()}
          onClick={addDraft}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </Button>
      </div>

      {inputError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-red-600 dark:text-red-400"
        >
          {inputError}
        </p>
      )}

      {!inputError && helperText && (
        <p id={helperId} className="text-xs text-[var(--se-text-muted)]">
          {helperText}
        </p>
      )}

      {values.length > 0 && (
        mode === 'urls' ? (
          <ul className="space-y-2 pt-1">
            {values.map((url, idx) => (
              <li
                key={`${url}-${idx}`}
                className="flex items-center gap-3 rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-2"
              >
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[var(--se-surface)]">
                  <ImageWithFallback
                    src={url}
                    alt={`Photo preview ${idx + 1}`}
                    className="h-full w-full"
                    compact
                  />
                </div>
                <span className="wrap-anywhere min-w-0 flex-1 text-xs font-medium text-[var(--se-text)]">
                  {url}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeAt(idx)}
                  aria-label={`Remove photo ${idx + 1}`}
                  className="btn-press flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--se-text-muted)] hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-wrap gap-2 pt-1">
            {values.map((amenity, idx) => {
              const Icon = getAmenityIcon(amenity);
              return (
                <li
                  key={`${amenity}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] py-1 pl-3 pr-1.5 text-xs font-semibold text-[var(--se-text)]"
                >
                  <Icon
                    className="h-3.5 w-3.5 text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                  <span>{amenity}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => removeAt(idx)}
                    aria-label={`Remove amenity ${amenity}`}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[var(--se-text-muted)] hover:bg-red-100 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )
      )}
    </div>
  );
}
