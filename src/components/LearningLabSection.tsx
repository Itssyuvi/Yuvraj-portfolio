import { useRef, useState, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { SafeImage } from './SafeImage.tsx';
import {
  HeadingReveal,
  ImageReveal,
  ScrollReveal,
  SectionDivider,
  TextLine,
  TextSequence,
  SCROLL_EASE,
} from './ScrollReveal.tsx';
import { sanitizeUrl } from '../lib/portfolioService.ts';
import type { LearningUpdate } from '../types/portfolio.ts';

interface LearningLabSectionProps {
  updates: LearningUpdate[];
}

export function LearningLabSection({ updates }: LearningLabSectionProps) {
  const [filter, setFilter] = useState<'All' | 'Studying' | 'Completed'>('All');
  const reduced = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);

  // Progressive scroll-linked rail beside the learning feed
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 80%', 'end 62%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  const railScaleY = useTransform(smoothProgress, [0, 1], [0, 1]);

  const filtered = useMemo(
    () => (filter === 'All' ? updates : updates.filter((u) => u.status === filter)),
    [updates, filter],
  );

  return (
    <section id="learning" className="relative py-24 lg:py-28 px-6 lg:px-10 overflow-hidden">
      <SectionDivider className="absolute top-0 inset-x-0" align="center" />

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <TextSequence className="space-y-3 max-w-2xl" stagger={0.11}>
            <TextLine>
              <p className="text-xs font-medium text-[var(--accent)]">Engineering Journey</p>
            </TextLine>
            <HeadingReveal
              as="h2"
              delay={0.08}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] text-balance"
            >
              Currently Exploring
            </HeadingReveal>
            <TextLine>
              <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] leading-relaxed">
                A live learning log distinguishing completed fundamentals from active topics in Data Science, Deep Learning, TensorFlow, LLM Applications, and Model Deployment.
              </p>
            </TextLine>
          </TextSequence>

          <ScrollReveal direction="right" delay={0.1} distance={16} className="self-start">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--hairline)]">
              {(['All', 'Studying', 'Completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filter === status
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </ScrollReveal>
        </div>

        {/* Chronological feed with progressive scroll-linked rail */}
        <div ref={railRef} className="relative pl-6 md:pl-8">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-px bg-[var(--hairline)]"
          />
          {!reduced && (
            <motion.div
              aria-hidden="true"
              style={{ scaleY: railScaleY, transformOrigin: 'top center' }}
              className="absolute left-0 top-0 bottom-0 w-[1.5px] bg-[var(--accent)] will-change-transform"
            />
          )}

          <div>
            {filtered.length === 0 ? (
              <div className="py-14 text-center rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] text-sm text-[var(--ink-muted)]">
                No learning updates published for this filter yet.
              </div>
            ) : (
              <div className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
                <AnimatePresence mode="popLayout">
                  {filtered.map((item, idx) => {
                    const resource = sanitizeUrl(item.resourceUrl);
                    const img = sanitizeUrl(item.imageUrl);
                    const fromX = idx % 2 === 0 ? -28 : 28;
                    return (
                      <motion.article
                        key={item.id}
                        layout={!reduced}
                        initial={reduced ? undefined : { opacity: 0, x: fromX }}
                        whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        exit={reduced ? undefined : { opacity: 0, x: 12 }}
                        transition={{
                          duration: 0.62,
                          delay: Math.min(idx * 0.085, 0.36),
                          ease: SCROLL_EASE,
                        }}
                        className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                      >
                        <div className="md:col-span-3 flex flex-col gap-1">
                          <span className="font-mono text-xs text-[var(--ink-muted)]">{item.date}</span>
                          <div className="flex items-center gap-2 text-xs">
                            <span
                              className={
                                item.status === 'Completed'
                                  ? 'text-cyan-600 dark:text-cyan-400 font-medium'
                                  : 'text-violet-600 dark:text-violet-400 font-medium'
                              }
                            >
                              {item.status}
                            </span>
                            <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
                            <span className="text-[var(--ink-muted)]">{item.category}</span>
                          </div>
                        </div>

                        <div className={img ? 'md:col-span-6 space-y-2' : 'md:col-span-9 space-y-2'}>
                          <h3 className="font-display text-lg font-semibold text-[var(--ink)] tracking-tight">
                            {item.topic}
                          </h3>
                          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-[68ch]">
                            {item.description}
                          </p>
                          {resource && (
                            <a
                              href={resource}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
                            >
                              Reference resource
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        {img && (
                          <ImageReveal className="md:col-span-3 rounded-xl border border-[var(--hairline)] aspect-[16/10]">
                            <SafeImage
                              src={img}
                              alt={item.topic}
                              fallbackTitle={item.topic}
                              className="w-full h-full object-cover"
                            />
                          </ImageReveal>
                        )}
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
