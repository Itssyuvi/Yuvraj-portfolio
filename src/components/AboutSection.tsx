import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  HeadingReveal,
  ScrollReveal,
  SectionAmbientOrb,
  SectionDivider,
  StaggerGroup,
  StaggerItem,
  TextLine,
  TextSequence,
  getBilateralEntrance,
  SCROLL_EASE,
} from './ScrollReveal.tsx';
import { InteractiveCard } from './InteractiveCard.tsx';
import { useIsMobile } from '../hooks/useScrollInView.ts';
import type { JourneyMilestone, ProfileConfig } from '../types/portfolio.ts';

interface AboutSectionProps {
  profile: ProfileConfig;
  journey: JourneyMilestone[];
}

export function AboutSection({ profile, journey }: AboutSectionProps) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const timelineRef = useRef<HTMLDivElement>(null);

  // Progressive scroll-linked timeline fill (horizontal on desktop, vertical on mobile)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 58%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  const trackScaleX = useTransform(smoothProgress, [0, 1], [0, 1]);
  const trackScaleY = useTransform(smoothProgress, [0, 1], [0, 1]);

  return (
    <section
      id="about"
      className="relative py-24 lg:py-28 px-6 lg:px-10 overflow-hidden"
    >
      <SectionDivider className="absolute top-0 inset-x-0" />
      <SectionAmbientOrb
        offsetY={64}
        className="-top-24 -right-24 w-[420px] h-[420px] rounded-full bg-blue-600/5 dark:bg-blue-500/8 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Clean text-led About layout with progressive text reveals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <TextSequence className="lg:col-span-5 space-y-4" stagger={0.11}>
            <TextLine>
              <p className="text-xs font-medium text-[var(--accent)]">About Me</p>
            </TextLine>
            <HeadingReveal
              as="h2"
              delay={0.08}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] text-balance leading-[1.12]"
            >
              Bridging machine learning curiosity with solid software engineering
            </HeadingReveal>
            <TextLine>
              <p className="text-xs text-[var(--ink-muted)] pt-2">
                {profile.position}
              </p>
            </TextLine>
          </TextSequence>

          <TextSequence className="lg:col-span-7 space-y-5" stagger={0.14} delay={0.12}>
            <TextLine>
              <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-[1.75] max-w-[68ch]">
                {profile.intro}
              </p>
            </TextLine>
            {profile.aboutStory && (
              <TextLine>
                <p className="text-[15px] text-[var(--ink-muted)] leading-[1.75] max-w-[68ch]">
                  {profile.aboutStory}
                </p>
              </TextLine>
            )}
          </TextSequence>
        </div>

        {/* Animated Goal + Frontend highlight row entering from opposite sides */}
        <StaggerGroup className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6" stagger={0.12}>
          <StaggerItem variant="left">
            <InteractiveCard variant="surface" className="h-full rounded-2xl p-6 sm:p-7">
              <div className="space-y-2.5">
                <p className="font-mono text-xs text-[var(--accent)]">01 · Career Goal</p>
                <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                  Practical AI/ML Engineering
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {profile.careerGoal ||
                    'Become a professional AI/ML Engineer and build practical AI-powered solutions that solve real-world problems.'}
                </p>
              </div>
            </InteractiveCard>
          </StaggerItem>

          <StaggerItem variant="right">
            <InteractiveCard variant="surface" className="h-full rounded-2xl p-6 sm:p-7">
              <div className="space-y-2.5">
                <p className="font-mono text-xs text-[var(--accent)]">02 · Interface Craft</p>
                <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                  Frontend Engineering
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {profile.frontendHighlight ||
                    'Hands-on frontend development experience with HTML, CSS, JavaScript, and React.js to deliver responsive AI interfaces.'}
                </p>
              </div>
            </InteractiveCard>
          </StaggerItem>
        </StaggerGroup>

        {/* Progressive scroll-linked Learning Journey timeline */}
        {journey.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[var(--hairline)]">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
              <HeadingReveal
                as="h3"
                className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]"
              >
                Learning Journey
              </HeadingReveal>
              <ScrollReveal direction="right" distance={16} delay={0.08}>
                <span className="text-xs text-[var(--ink-muted)]">
                  B.Tech Computer Science Engineering progression
                </span>
              </ScrollReveal>
            </div>

            <div ref={timelineRef} className="relative">
              {/* Desktop horizontal scroll progress line */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-0 left-0 right-0 h-px bg-[var(--hairline)]"
              />
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ scaleX: trackScaleX, transformOrigin: 'left center' }}
                  className="hidden md:block absolute top-0 left-0 right-0 h-[1.5px] bg-[var(--accent)] will-change-transform"
                />
              )}

              {/* Mobile vertical scroll progress line */}
              <div
                aria-hidden="true"
                className="md:hidden absolute top-2 bottom-2 left-0 w-px bg-[var(--hairline)]"
              />
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ scaleY: trackScaleY, transformOrigin: 'top center' }}
                  className="md:hidden absolute top-2 bottom-2 left-0 w-[1.5px] bg-[var(--accent)] will-change-transform"
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 pl-6 md:pl-0 md:pt-8">
                {journey.map((item, idx) => {
                  const enter = getBilateralEntrance(idx, 3, isMobile);
                  return (
                    <motion.div
                      key={item.id}
                      initial={
                        reduced
                          ? undefined
                          : { opacity: 0, x: enter.x, y: enter.y, scale: enter.scale, rotate: enter.rotate * 0.5 }
                      }
                      whileInView={reduced ? undefined : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.72,
                        delay: idx * 0.12,
                        ease: SCROLL_EASE,
                      }}
                      className="h-full"
                    >
                      <InteractiveCard variant="subtle" className="h-full rounded-2xl p-5 sm:p-6">
                        <div className="flex flex-col gap-3 h-full">
                          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] font-mono">
                            <span className="text-[var(--accent)]">0{idx + 1}</span>
                            <span aria-hidden="true">/</span>
                            <span>{item.period}</span>
                          </div>
                          <h4 className="font-display text-lg font-semibold text-[var(--ink)] tracking-tight">
                            {item.title}
                          </h4>
                          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                            {item.description}
                          </p>
                          {item.focus && (
                            <span className="mt-auto pt-2 text-xs font-medium text-[var(--ink-secondary)]">
                              {item.focus}
                            </span>
                          )}
                        </div>
                      </InteractiveCard>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
