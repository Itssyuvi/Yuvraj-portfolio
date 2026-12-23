import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/**
 * Desktop-only ambient cursor spotlight + delicate interactive ring.
 * Never hides the native OS cursor, renders zero React state updates per frame,
 * and completely unmounts on touch/mobile devices or when reduced motion is preferred.
 */
export function CursorSpotlight() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const rawX = useMotionValue(-300);
  const rawY = useMotionValue(-300);
  const visible = useMotionValue(0);
  const ringScale = useMotionValue(1);

  const glowX = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.5 });
  const glowY = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.5 });
  const ringX = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.25 });
  const ringY = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.25 });
  const smoothScale = useSpring(ringScale, { stiffness: 320, damping: 26 });

  useEffect(() => {
    if (reduced || typeof window === 'undefined' || !window.matchMedia) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      visible.set(1);

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, textarea, select, [data-cursor="interactive"]'),
      );
      ringScale.set(isInteractive ? 1.65 : 1);
    };

    const handleLeave = () => {
      visible.set(0);
      ringScale.set(1);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, rawX, rawY, visible, ringScale]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* Soft radial ambient glow following pointer */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: visible,
          background:
            'radial-gradient(circle, var(--spotlight-ambient) 0%, transparent 66%)',
        }}
        className="absolute w-[420px] h-[420px] rounded-full will-change-transform"
      />
      {/* Delicate outer reticle ring that expands on interactive elements */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
          scale: smoothScale,
          opacity: visible,
        }}
        className="absolute w-7 h-7 rounded-full border border-[var(--accent)]/35 will-change-transform"
      />
    </div>
  );
}
