import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
  /**
   * Hierarchy levels:
   * - `featured`: Glass + animated border + radial spotlight + smooth 3D tilt + lift (project cards)
   * - `surface`: Glass + animated border + radial spotlight + subtle lift, no heavy tilt (skills, repos, form)
   * - `subtle`: Hairline surface + gentle spotlight + subtle border glow (timeline blocks)
   */
  variant?: 'featured' | 'surface' | 'subtle';
}

function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return fine;
}

export function InteractiveCard({
  children,
  className = '',
  variant = 'surface',
}: InteractiveCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const finePointer = useFinePointer();
  const interactive = finePointer && !reduced;

  // Zero React re-renders during pointer tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);

  const rotateXTarget = useMotionValue(0);
  const rotateYTarget = useMotionValue(0);
  const rotateX = useSpring(rotateXTarget, { stiffness: 260, damping: 24, mass: 0.45 });
  const rotateY = useSpring(rotateYTarget, { stiffness: 260, damping: 24, mass: 0.45 });

  const spotlightRadius = variant === 'featured' ? 360 : variant === 'surface' ? 280 : 220;
  const spotlightBg = useMotionTemplate`radial-gradient(${spotlightRadius}px circle at ${mouseX}px ${mouseY}px, var(--spotlight-card), transparent 68%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mouseX.set(px);
    mouseY.set(py);
    spotlightOpacity.set(1);

    if (variant === 'featured') {
      const nx = px / rect.width - 0.5;
      const ny = py / rect.height - 0.5;
      rotateXTarget.set(ny * -5.2);
      rotateYTarget.set(nx * 5.2);
    }
  };

  const handleLeave = () => {
    spotlightOpacity.set(0);
    rotateXTarget.set(0);
    rotateYTarget.set(0);
  };

  const baseStyles =
    variant === 'featured'
      ? 'ui-glass ui-gradient-border border border-[var(--glass-border)] hover:border-transparent'
      : variant === 'surface'
      ? 'ui-glass ui-gradient-border border border-[var(--glass-border)] hover:border-transparent'
      : 'ui-gradient-border border border-[var(--hairline)] bg-[var(--glass-bg)]/50 backdrop-blur-[6px]';

  const hoverTransform =
    variant === 'featured' && !reduced
      ? { y: -5, scale: 1.01 }
      : variant === 'surface' && !reduced
      ? { y: -3, scale: 1.006 }
      : variant === 'subtle' && !reduced
      ? { y: -2 }
      : undefined;

  return (
    <div style={variant === 'featured' && interactive ? { perspective: 1100 } : undefined} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileHover={interactive ? hoverTransform : undefined}
        whileTap={reduced ? undefined : { scale: 0.99 }}
        style={
          variant === 'featured' && interactive
            ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
            : undefined
        }
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        data-cursor={interactive ? 'interactive' : undefined}
        className={`relative overflow-hidden ${baseStyles} ${className}`}
      >
        {/* Cursor-tracking radial spotlight */}
        {interactive && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBg, opacity: spotlightOpacity }}
            transition={{ duration: 0.22 }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
          />
        )}
        <div className="relative z-20 h-full flex flex-col">{children}</div>
      </motion.div>
    </div>
  );
}
