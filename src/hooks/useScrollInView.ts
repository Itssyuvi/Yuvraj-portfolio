import { useEffect, useRef, useState, type RefObject } from 'react';

interface UseInViewOnceOptions {
  /** IntersectionObserver rootMargin (default triggers just before element settles in view) */
  rootMargin?: string;
  /** Minimum visible ratio before triggering (keep small for tall mobile sections) */
  threshold?: number;
  /** Trigger only once (default true to avoid unnecessary replay) */
  once?: boolean;
}

/**
 * Lightweight Intersection Observer hook for scroll-triggered animations.
 * Safely falls back to `true` if IntersectionObserver is unavailable so
 * content is never trapped invisible.
 */
export function useInViewOnce<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewOnceOptions = {},
): [RefObject<T | null>, boolean] {
  const { rootMargin = '0px 0px -60px 0px', threshold = 0.08, once = true } = options;
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold, once]);

  return [ref, inView];
}

/**
 * Detects narrow/mobile viewports to soften parallax travel distances for
 * smooth 60 FPS scrolling on touch devices.
 */
export function useIsMobile(breakpointPx = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpointPx]);

  return isMobile;
}
