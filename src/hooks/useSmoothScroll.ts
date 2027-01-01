import { createContext, useContext, useEffect } from 'react';

export interface ScrollToOptions {
  offset?: number;
  immediate?: boolean;
}

export interface SmoothScrollContextValue {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: ScrollToOptions,
  ) => void;
  lockScroll: () => void;
  unlockScroll: () => void;
}

export const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => undefined,
  lockScroll: () => undefined,
  unlockScroll: () => undefined,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * Ref-counted page scroll lock for modals, drawers, and popups.
 */
export function useScrollLock(isLocked: boolean) {
  const { lockScroll, unlockScroll } = useSmoothScroll();

  useEffect(() => {
    if (!isLocked) {
      return;
    }
    lockScroll();
    return () => {
      unlockScroll();
    };
  }, [isLocked, lockScroll, unlockScroll]);
}
