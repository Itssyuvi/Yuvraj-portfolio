import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  HeadingReveal,
  ScrollReveal,
  SectionAmbientOrb,
  SectionDivider,
  TextLine,
  TextSequence,
  getBilateralEntrance,
  SCROLL_EASE,
} from './ScrollReveal.tsx';
import { InteractiveCard } from './InteractiveCard.tsx';
import { TechLogo, getTechGlowColor } from './TechLogo.tsx';
import { useIsMobile } from '../hooks/useScrollInView.ts';
import type {
  LegacySkillCategory,
  SkillCategory,
  SkillItem,
  SkillProficiency,
} from '../types/portfolio.ts';

interface ExpertiseSectionProps {
  skills: SkillItem[];
}

const ORDERED_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'AI & Machine Learning',
  'Generative AI',
  'Frontend Development',
  'Backend Development',
  'Developer Tools',
];

const CATEGORY_FILTERS: ('All' | SkillCategory)[] = ['All', ...ORDERED_CATEGORIES];

const PROFICIENCY_FILTERS: ('All' | SkillProficiency)[] = [
  'All',
  'Learned',
  'Practicing',
  'Exploring',
];

const STAGE_LABEL_CLASS: Record<SkillProficiency, string> = {
  Learned: 'text-cyan-600 dark:text-cyan-400',
  Practicing: 'text-blue-600 dark:text-blue-400',
  Exploring: 'text-violet-600 dark:text-violet-400',
};

const LEGACY_MAP: Record<LegacySkillCategory, SkillCategory> = {
  Programming: 'Programming Languages',
  'Machine Learning': 'AI & Machine Learning',
  'AI & Generative AI': 'Generative AI',
  Frontend: 'Frontend Development',
  'Backend & Tools': 'Backend Development',
};

function normalizeCategory(cat: SkillCategory | LegacySkillCategory): SkillCategory {
  if (cat in LEGACY_MAP) {
    return LEGACY_MAP[cat as LegacySkillCategory];
  }
  return cat as SkillCategory;
}

/** Tracks live responsive column count matching Tailwind grid breakpoints (1 / 2 / 3 / 4) */
function useGridColumns(): number {
  const [cols, setCols] = useState(4);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const compute = () => {
      const w = window.innerWidth;
      if (w >= 1280) setCols(4);
      else if (w >= 1024) setCols(3);
      else if (w >= 640) setCols(2);
      else setCols(1);
    };
    compute();
    window.addEventListener('resize', compute, { passive: true });
    return () => window.removeEventListener('resize', compute);
  }, []);

  return cols;
}

function TechSkillCard({
  skill,
  index,
  columns,
  isMobile,
  reduced,
}: {
  skill: SkillItem;
  index: number;
  columns: number;
  isMobile: boolean;
  reduced: boolean | null;
}) {
  const glowColor = getTechGlowColor(skill.name, skill.iconKey);
  const floatDelay = `${(index % 7) * 0.45}s`;
  const enter = getBilateralEntrance(index, columns, isMobile);
  const staggerDelay = Math.min((index % Math.max(columns * 2, 4)) * 0.09, 0.45);

  return (
    <motion.div
      layout={!reduced}
      initial={
        reduced
          ? undefined
          : {
              opacity: 0,
              x: enter.x,
              y: enter.y,
              scale: enter.scale,
              rotate: enter.rotate,
            }
      }
      whileInView={
        reduced
          ? undefined
          : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
      }
      viewport={{ once: true, amount: 0.2 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.92, y: -10 }}
      transition={{
        duration: 0.72,
        delay: staggerDelay,
        ease: SCROLL_EASE,
      }}
      className="h-full"
    >
      <InteractiveCard
        variant="featured"
        className="group h-full rounded-2xl p-5"
      >
        <div className="flex flex-col gap-3 h-full">
          {/* Logo row entering from side/center with rotation + hover scale, glow & tooltip */}
          <div className="flex items-start justify-between gap-3">
            <motion.div
              className="relative shrink-0"
              title={skill.name}
              initial={
                reduced
                  ? undefined
                  : {
                      opacity: 0,
                      x: enter.x * 0.35,
                      rotate: enter.rotate * 2.2,
                      scale: 0.75,
                    }
              }
              whileInView={
                reduced
                  ? undefined
                  : { opacity: 1, x: 0, rotate: 0, scale: 1 }
              }
              viewport={{ once: true, amount: 0.2 }}
              whileHover={reduced ? undefined : { scale: 1.12, rotate: enter.x < 0 ? -4 : enter.x > 0 ? 4 : 0 }}
              transition={{
                duration: 0.78,
                delay: staggerDelay + 0.05,
                ease: SCROLL_EASE,
              }}
            >
              {/* Soft brand-colored glow revealed on hover */}
              <div
                aria-hidden="true"
                style={{ backgroundColor: glowColor }}
                className="pointer-events-none absolute -inset-2.5 rounded-2xl blur-xl opacity-0 group-hover:opacity-45 transition-opacity duration-300"
              />
              <div
                style={reduced ? undefined : { animationDelay: floatDelay }}
                className={`relative flex items-center justify-center w-12 h-12 rounded-xl border border-[var(--hairline)] group-hover:border-[var(--hairline-strong)] bg-[var(--surface-elevated)]/85 transition-colors duration-300 ${
                  reduced ? '' : 'tech-logo-float'
                }`}
              >
                <TechLogo
                  name={skill.name}
                  iconKey={skill.iconKey}
                  size="md"
                  className="transition-transform duration-300 ease-out group-hover:scale-110"
                />
              </div>

              {/* Clean hover tooltip containing the technology name */}
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-30 hidden md:block whitespace-nowrap rounded-md border border-[var(--hairline-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] shadow-lg opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250"
              >
                {skill.name}
              </span>
            </motion.div>

            <span
              className={`text-xs font-medium whitespace-nowrap shrink-0 pt-1 ${
                STAGE_LABEL_CLASS[skill.proficiency]
              }`}
            >
              {skill.proficiency}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors duration-300">
              {skill.name}
            </h3>
            {skill.description && (
              <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] leading-relaxed">
                {skill.description}
              </p>
            )}
          </div>
        </div>
      </InteractiveCard>
    </motion.div>
  );
}

function CategoryBlock({
  title,
  items,
  columns,
  isMobile,
  reduced,
}: {
  title: SkillCategory;
  items: SkillItem[];
  columns: number;
  isMobile: boolean;
  reduced: boolean | null;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-4 border-b border-[var(--hairline)] pb-3">
        <HeadingReveal
          as="h3"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[var(--ink)]"
        >
          {title}
        </HeadingReveal>
        <ScrollReveal direction="right" distance={20} duration={0.55}>
          <span className="font-mono text-xs text-[var(--ink-muted)] shrink-0">
            {items.length} {items.length === 1 ? 'tool' : 'tools'}
          </span>
        </ScrollReveal>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {items.map((skill, idx) => (
            <TechSkillCard
              key={skill.id}
              skill={skill}
              index={idx}
              columns={columns}
              isMobile={isMobile}
              reduced={reduced}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ExpertiseSection({ skills }: ExpertiseSectionProps) {
  const [category, setCategory] = useState<'All' | SkillCategory>('All');
  const [stage, setStage] = useState<'All' | SkillProficiency>('All');
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const columns = useGridColumns();

  const normalizedSkills = useMemo(
    () =>
      skills.map((s) => ({
        ...s,
        normalizedCategory: normalizeCategory(s.category),
      })),
    [skills],
  );

  const filtered = useMemo(
    () =>
      normalizedSkills.filter((s) => {
        if (category !== 'All' && s.normalizedCategory !== category) return false;
        if (stage !== 'All' && s.proficiency !== stage) return false;
        return true;
      }),
    [normalizedSkills, category, stage],
  );

  const grouped = useMemo(() => {
    const activeOrder = category === 'All' ? ORDERED_CATEGORIES : [category];
    return activeOrder
      .map((cat) => ({
        title: cat,
        items: filtered.filter((s) => s.normalizedCategory === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered, category]);

  const stageCounts = useMemo(
    () => ({
      Learned: skills.filter((s) => s.proficiency === 'Learned').length,
      Practicing: skills.filter((s) => s.proficiency === 'Practicing').length,
      Exploring: skills.filter((s) => s.proficiency === 'Exploring').length,
    }),
    [skills],
  );

  return (
    <section id="expertise" className="relative py-24 lg:py-28 px-6 lg:px-10 overflow-hidden">
      <SectionDivider className="absolute top-0 inset-x-0" align="center" />
      <SectionAmbientOrb
        offsetY={60}
        className="top-1/4 -right-28 w-[440px] h-[440px] rounded-full bg-cyan-500/5 dark:bg-cyan-400/7 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <TextSequence className="space-y-3 max-w-2xl" stagger={0.1}>
            <TextLine>
              <p className="text-xs font-medium text-[var(--accent)]">Technology Stack &amp; Skills</p>
            </TextLine>
            <HeadingReveal
              as="h2"
              delay={0.08}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] text-balance"
            >
              Official tools, frameworks, and languages by hands-on stage
            </HeadingReveal>
            <TextLine>
              <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] leading-relaxed">
                Every technology is paired with its official brand emblem and honestly labeled as Learned, Practicing, or Exploring — editable anytime in the Admin dashboard.
              </p>
            </TextLine>
          </TextSequence>

          <ScrollReveal direction="right" delay={0.14} distance={24} className="shrink-0">
            <div className="flex items-center gap-6 text-xs text-[var(--ink-muted)] font-mono">
              <span><strong className="text-cyan-600 dark:text-cyan-400 font-medium">{stageCounts.Learned}</strong> Learned</span>
              <span><strong className="text-blue-600 dark:text-blue-400 font-medium">{stageCounts.Practicing}</strong> Practicing</span>
              <span><strong className="text-violet-600 dark:text-violet-400 font-medium">{stageCounts.Exploring}</strong> Exploring</span>
            </div>
          </ScrollReveal>
        </div>

        {/* Interactive category filter + proficiency filter */}
        <ScrollReveal
          direction="up"
          delay={0.14}
          distance={18}
          className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-12"
        >
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--hairline)]">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--hairline)] self-start">
            {PROFICIENCY_FILTERS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setStage(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                  stage === level
                    ? 'bg-[var(--surface-elevated)] text-[var(--ink)] border border-[var(--hairline-strong)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {level === 'All' ? 'All stages' : level}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Categorized responsive technology grid */}
        {grouped.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] text-sm text-[var(--ink-muted)]">
            No technologies match the selected filters.
          </div>
        ) : (
          <div className="space-y-14">
            {grouped.map((group) => (
              <CategoryBlock
                key={group.title}
                title={group.title}
                items={group.items}
                columns={columns}
                isMobile={isMobile}
                reduced={reduced}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
