import { Home } from 'lucide-react';

interface BrandLogoProps {
  inverted?: boolean;
}

export function BrandLogo({ inverted = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--se-brand)] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
        <Home className="h-4.5 w-4.5 stroke-[2.2]" />
      </span>
      <span
        className={`font-display text-xl font-semibold tracking-tight ${
          inverted ? 'text-white' : 'text-[var(--se-text)]'
        }`}
      >
        Stay<span className="text-[var(--se-brand)]">Ease</span>
      </span>
    </span>
  );
}
