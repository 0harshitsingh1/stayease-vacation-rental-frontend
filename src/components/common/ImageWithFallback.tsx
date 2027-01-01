import { useState, type CSSProperties } from 'react';
import { Building2 } from 'lucide-react';
import { getSampleImageUrl } from '../../utils/sampleImages';

interface ImageWithFallbackProps {
  src?: string | null;
  /**
   * Optional deterministic key (e.g. `"hotel-1"`, `"hotel-1-2"`, `"room-3"`,
   * `"hero"`, `"goa"`). When `src` is missing or fails to load, falls back
   * once to the temporary Picsum sample image for this key. If that also fails,
   * renders a plain placeholder with no retry loop.
   */
  sampleKey?: string;
  alt: string;
  className?: string;
  placeholderLabel?: string;
  compact?: boolean;
  eager?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
  style?: CSSProperties;
  fallbackSrc?: string;
  onLoad?: () => void;
}

export function ImageWithFallback({
  src,
  sampleKey,
  alt,
  className = '',
  placeholderLabel = 'Photo unavailable',
  compact = false,
  eager = false,
  fetchPriority,
  style,
  fallbackSrc,
  onLoad,
}: ImageWithFallbackProps) {
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  const primary = src?.trim() || '';
  const sample =
    fallbackSrc?.trim() || (sampleKey ? getSampleImageUrl(sampleKey) : '');

  const candidate =
    primary && !failedUrls.has(primary)
      ? primary
      : sample && !failedUrls.has(sample)
        ? sample
        : '';

  if (!candidate) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] ${className}`}
      >
        <span
          className={`flex items-center justify-center rounded-2xl bg-[var(--se-surface)] text-[var(--se-brand)] ring-1 ring-[var(--se-border)] ${
            compact ? 'h-8 w-8 rounded-xl' : 'h-12 w-12'
          }`}
        >
          <Building2
            className={
              compact ? 'h-4 w-4 stroke-[1.75]' : 'h-6 w-6 stroke-[1.75]'
            }
            aria-hidden="true"
          />
        </span>
        {!compact && placeholderLabel && (
          <span className="px-3 text-center text-xs font-medium text-[var(--se-text-muted)]">
            {placeholderLabel}
          </span>
        )}
      </div>
    );
  }

  const isLoaded = eager || loadedUrl === candidate;

  return (
    <img
      src={candidate}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={fetchPriority}
      decoding="async"
      style={style}
      onLoad={() => {
        setLoadedUrl(candidate);
        onLoad?.();
      }}
      onError={() => {
        setFailedUrls((prev) => {
          if (prev.has(candidate)) {
            return prev;
          }
          const next = new Set(prev);
          next.add(candidate);
          return next;
        });
      }}
      className={`se-img-fade object-cover ${isLoaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
