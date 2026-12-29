import { useState } from 'react';
import { ImageIcon } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string | null;
  fallbackSrc?: string | null;
  alt: string;
  className?: string;
  placeholderLabel?: string;
}

export function ImageWithFallback({
  src,
  fallbackSrc,
  alt,
  className = '',
  placeholderLabel = 'No photo available',
}: ImageWithFallbackProps) {
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());

  const primary = src?.trim() || '';
  const fallback = fallbackSrc?.trim() || '';

  const candidate =
    primary && !failedUrls.has(primary)
      ? primary
      : fallback && !failedUrls.has(fallback)
        ? fallback
        : '';

  if (!candidate) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1.5 bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] ${className}`}
      >
        <ImageIcon className="h-7 w-7 stroke-[1.5] opacity-70" />
        {placeholderLabel && (
          <span className="px-2 text-center text-xs font-medium opacity-80">
            {placeholderLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={candidate}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        setFailedUrls((prev) => {
          const next = new Set(prev);
          next.add(candidate);
          return next;
        });
      }}
      className={`object-cover ${className}`}
    />
  );
}
