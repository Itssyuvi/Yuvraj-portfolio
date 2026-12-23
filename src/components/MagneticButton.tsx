import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon' | 'custom';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
  magneticStrength?: number;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'btn-primary-premium btn-sweep inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-medium whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]',
  secondary:
    'btn-secondary-premium btn-sweep ui-gradient-border inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[var(--ink)] text-sm font-medium whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]',
  ghost:
    'btn-ghost-underline inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm',
  icon:
    'btn-secondary-premium ui-gradient-border inline-flex items-center justify-center w-11 h-11 rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]',
  custom: '',
};

export function MagneticButton({
  children,
  className = '',
  variant = 'custom',
  onClick,
  href,
  target,
  rel,
  download,
  type = 'button',
  disabled = false,
  ariaLabel,
  magneticStrength = 0.16,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextRippleId = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 280, damping: 20, mass: 0.4 });

  const enableMagnetic = finePointer && !reduced && !disabled;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * magneticStrength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * magneticStrength;
    x.set(Math.max(-7, Math.min(7, dx)));
    y.set(Math.max(-6, Math.min(6, dy)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const spawnRipple = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (reduced || disabled || variant === 'ghost' || variant === 'custom') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const rx = e.clientX === 0 ? rect.width / 2 : e.clientX - rect.left;
      const ry = e.clientY === 0 ? rect.height / 2 : e.clientY - rect.top;
      const id = ++nextRippleId.current;
      setRipples((prev) => [...prev.slice(-2), { id, x: rx, y: ry, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
    },
    [reduced, disabled, variant],
  );

  const mergedClass = `${VARIANT_CLASSES[variant]} ${className}`.trim();

  const innerContent = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="ui-ripple"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      style={enableMagnetic ? { x: springX, y: springY } : undefined}
      whileHover={enableMagnetic && variant !== 'ghost' ? { scale: 1.028 } : undefined}
      whileTap={reduced || disabled ? undefined : { scale: 0.965 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      data-cursor={enableMagnetic ? 'interactive' : undefined}
      className="inline-flex"
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          download={download}
          aria-label={ariaLabel}
          onClick={(e) => {
            spawnRipple(e);
            onClick?.();
          }}
          className={mergedClass}
        >
          {variant === 'ghost' || variant === 'custom' ? children : innerContent}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
          aria-label={ariaLabel}
          onClick={(e) => {
            spawnRipple(e);
            onClick?.();
          }}
          className={mergedClass}
        >
          {variant === 'ghost' || variant === 'custom' ? children : innerContent}
        </button>
      )}
    </motion.div>
  );
}
