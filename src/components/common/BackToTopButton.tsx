import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 460);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => scrollTo(0)}
          aria-label="Back to top"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.92 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          className="se-glass-panel btn-press fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full text-white transition hover:bg-white/20 md:bottom-8 md:right-8"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
