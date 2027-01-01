import { Home } from 'lucide-react';

interface BrandLogoProps {
  inverted?: boolean;
  size?: 'md' | 'lg';
}

export function BrandLogo({ inverted = false, size = 'md' }: BrandLogoProps) {
  const isLarge = size === 'lg';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex items-center justify-center rounded-xl bg-[var(--se-brand)] text-white shadow-sm transition-transform duration-200 group-hover:scale-105 ${
          isLarge ? 'h-11 w-11' : 'h-9 w-9'
        }`}
      >
        <Home className={`${isLarge ? 'h-5 w-5' : 'h-4.5 w-4.5'} stroke-[2.2]`} />
      </span>
      <span
        className={`font-display font-semibold tracking-tight ${
          isLarge ? 'text-2xl' : 'text-xl'
        } ${inverted ? 'text-white' : 'text-[var(--se-text)]'}`}
      >
        Stay<span className="text-[var(--se-brand)]">Ease</span>
      </span>
    </span>
  );
}
