import { useRef, type ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';
import { useIsMobile } from '../hooks/useScrollInView.ts';

/** Signature settling curve — crisp deceleration, zero rubbery bounce */
export const SCROLL_EASE = [0.16, 1, 0.3, 1] as const;

/** Shared Framer Motion viewport configuration (triggers naturally once on scroll) */
export const SECTION_VIEWPORT = {
  once: true,
  amount: 0.2 as const,
};

/** Safer viewport threshold for tall multi-row sections on smaller viewports */
export const SAFE_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';
  distance?: number;
  rotate?: number;
  /** Use safe 'some' amount on tall mobile blocks to guarantee reveal */
  safeAmount?: boolean;
}

/**
 * Scroll-triggered reveal powered by Framer Motion whileInView.
 * Uses fade-in, slide-up/down/left/right, scale, and optional subtle rotation.
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.65,
  direction = 'up',
  distance = 28,
  rotate = 0,
  safeAmount = false,
}: ScrollRevealProps) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const travel = isMobile ? Math.round(distance * 0.62) : distance;

  const initial =
    direction === 'up'
      ? { opacity: 0, y: travel, x: 0, scale: 1, rotate }
      : direction === 'down'
      ? { opacity: 0, y: -travel, x: 0, scale: 1, rotate }
      : direction === 'left'
      ? { opacity: 0, x: -travel, y: 0, scale: 0.97, rotate: rotate || -2 }
      : direction === 'right'
      ? { opacity: 0, x: travel, y: 0, scale: 0.97, rotate: rotate || 2 }
      : direction === 'scale'
      ? { opacity: 0, y: Math.round(travel * 0.35), x: 0, scale: 0.9, rotate }
      : { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0 };

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      viewport={safeAmount ? SAFE_VIEWPORT : SECTION_VIEWPORT}
      transition={{ duration, delay, ease: SCROLL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface HeadingRevealProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}

/**
 * Masked word-by-word text reveal triggered via whileInView.
 * Keeps full accessible heading text while progressively sliding each word up.
 */
export function HeadingReveal({
  children,
  as = 'h2',
  className = '',
  delay = 0,
}: HeadingRevealProps) {
  const reduced = useReducedMotion();
  const Tag = as;

  if (reduced) {
    return <Tag className={className}>{children}</Tag>;
  }

  const words = children.split(' ');
  const step = Math.min(0.085, Math.max(0.045, 0.55 / Math.max(words.length, 1)));

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: step,
        delayChildren: delay,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: { y: '112%', opacity: 0.15 },
    visible: {
      y: '0%',
      opacity: 1,
      transition: { duration: 0.62, ease: SCROLL_EASE },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={SECTION_VIEWPORT}
    >
      <Tag className={className} aria-label={children}>
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-top pb-[0.06em] -mb-[0.06em]"
          >
            <motion.span variants={wordVariants} className="inline-block">
              {word}
            </motion.span>
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        ))}
      </Tag>
    </motion.div>
  );
}

interface TextSequenceProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

/**
 * Progressively reveals eyebrow, heading, subtitle, and paragraphs on scroll.
 */
export function TextSequence({
  children,
  className = '',
  stagger = 0.11,
  delay = 0,
}: TextSequenceProps) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={SAFE_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function TextLine({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.62, ease: SCROLL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SectionDividerProps {
  className?: string;
  align?: 'left' | 'center';
}

/**
 * Animated hairline divider sweeping smoothly into view between sections.
 */
export function SectionDivider({ className = '', align = 'left' }: SectionDividerProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div
        aria-hidden="true"
        className={`h-px w-full bg-[var(--hairline)] ${className}`}
      />
    );
  }

  return (
    <div aria-hidden="true" className={`relative w-full h-px overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[var(--hairline)] opacity-40" />
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={SAFE_VIEWPORT}
        transition={{ duration: 0.9, ease: SCROLL_EASE }}
        style={{ transformOrigin: align === 'center' ? 'center center' : 'left center' }}
        className="absolute inset-0 bg-gradient-to-r from-[var(--accent)]/60 via-[var(--hairline-strong)] to-[var(--hairline)]"
      />
    </div>
  );
}

interface ParallaxLayerProps {
  children: ReactNode;
  className?: string;
  offsetY?: number;
  scaleRange?: [number, number];
}

export function ParallaxLayer({
  children,
  className = '',
  offsetY = 48,
  scaleRange,
}: ParallaxLayerProps) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  const travel = isMobile ? offsetY * 0.4 : offsetY;
  const y = useTransform(smoothProgress, [0, 1], [-travel, travel]);
  const scale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    scaleRange ? [scaleRange[0], 1, scaleRange[1]] : [1, 1, 1],
  );

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, scale }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface ImageRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Optical zoom + curtain reveal triggered once via whileInView.
 */
export function ImageReveal({ children, className = '', delay = 0 }: ImageRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <motion.div
        initial={{
          clipPath: 'inset(10% 0% 0% 0%)',
          scale: 1.11,
          opacity: 0.6,
        }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }}
        viewport={SECTION_VIEWPORT}
        transition={{ duration: 0.82, delay, ease: SCROLL_EASE }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Calculates bidirectional entrance offsets for grid items so:
 * - Left items fly in from the left with negative rotation
 * - Right items fly in from the right with positive rotation
 * - Center items smoothly scale up and fade in
 */
export function getBilateralEntrance(
  index: number,
  columns: number,
  isMobile: boolean,
): { x: number; y: number; rotate: number; scale: number } {
  if (columns <= 1 || isMobile) {
    const dir = index % 2 === 0 ? -1 : 1;
    return { x: dir * 48, y: 14, rotate: dir * 6, scale: 0.94 };
  }

  const col = index % columns;
  const center = (columns - 1) / 2;
  const delta = col - center;

  if (Math.abs(delta) < 0.01) {
    // Dead center column: smooth scale-up and fade-in
    return { x: 0, y: 24, rotate: 0, scale: 0.78 };
  }

  const normalized = delta / Math.max(center, 1); // -1 (far left) .. +1 (far right)
  return {
    x: Math.round(normalized * 96),
    y: 16,
    rotate: Number((normalized * 9).toFixed(1)),
    scale: 0.9,
  };
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

const makeStaggerItemVariants = (variant: 'up' | 'left' | 'right' | 'scale' = 'up'): Variants => {
  if (variant === 'left') {
    return {
      hidden: { opacity: 0, x: -42, rotate: -6 },
      visible: {
        opacity: 1,
        x: 0,
        rotate: 0,
        transition: { duration: 0.66, ease: SCROLL_EASE },
      },
    };
  }
  if (variant === 'right') {
    return {
      hidden: { opacity: 0, x: 42, rotate: 6 },
      visible: {
        opacity: 1,
        x: 0,
        rotate: 0,
        transition: { duration: 0.66, ease: SCROLL_EASE },
      },
    };
  }
  if (variant === 'scale') {
    return {
      hidden: { opacity: 0, scale: 0.86, y: 18 },
      visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: 0.64, ease: SCROLL_EASE },
      },
    };
  }
  return {
    hidden: { opacity: 0, y: 24, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.62, ease: SCROLL_EASE },
    },
  };
};

/**
 * Staggered reveal group triggered once via Framer Motion whileInView.
 */
export function StaggerGroup({
  children,
  className = '',
  stagger = 0.1,
  delayChildren = 0.06,
}: StaggerGroupProps) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: isMobile ? Math.min(stagger, 0.085) : stagger,
            delayChildren,
          },
        },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={SAFE_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
  variant = 'up',
}: {
  children: ReactNode;
  className?: string;
  variant?: 'up' | 'left' | 'right' | 'scale';
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div variants={makeStaggerItemVariants(variant)} className={className}>
      {children}
    </motion.div>
  );
}

export function SectionAmbientOrb({
  className = '',
  offsetY = 56,
}: {
  className?: string;
  offsetY?: number;
}) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const travel = isMobile ? offsetY * 0.35 : offsetY;
  const y = useTransform(scrollYProgress, [0, 1], [-travel, travel]);

  if (reduced) {
    return null;
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <motion.div style={{ y }} className={`absolute will-change-transform ${className}`} />
    </div>
  );
}
