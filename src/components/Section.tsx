import type { ReactNode } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

type SectionTone = 'default' | 'warm' | 'dark';

interface SectionProps {
  id?: string;
  tone?: SectionTone;
  reveal?: boolean;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<SectionTone, string> = {
  default: 'bg-[var(--se-bg)] text-[var(--se-text)]',
  warm: 'bg-[var(--se-surface-soft)] text-[var(--se-text)]',
  dark: 'bg-[#0f172a] text-[#f8fafc]',
};

export function Section({
  id,
  tone = 'default',
  reveal = false,
  className = '',
  containerClassName = '',
  children,
}: SectionProps) {
  const scrollReveal = useScrollReveal<HTMLElement>();

  return (
    <section
      id={id}
      ref={reveal ? scrollReveal.ref : undefined}
      className={`py-16 md:py-20 ${TONE_CLASSES[tone]} ${
        reveal ? `reveal ${scrollReveal.isVisible ? 'reveal-visible' : ''}` : ''
      } ${className}`}
    >
      <div className={`se-container ${containerClassName}`}>{children}</div>
    </section>
  );
}
