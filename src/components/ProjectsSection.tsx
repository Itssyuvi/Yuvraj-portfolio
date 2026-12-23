import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, X } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import {
  HeadingReveal,
  ImageReveal,
  ScrollReveal,
  SectionAmbientOrb,
  SectionDivider,
  TextLine,
  TextSequence,
  SCROLL_EASE,
} from './ScrollReveal.tsx';
import { InteractiveCard } from './InteractiveCard.tsx';
import { MagneticButton } from './MagneticButton.tsx';
import { TechLogo, resolveTechBrand } from './TechLogo.tsx';
import { useIsMobile } from '../hooks/useScrollInView.ts';
import { sanitizeUrl } from '../lib/portfolioService.ts';
import type { ProjectItem } from '../types/portfolio.ts';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category))).filter(Boolean);
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === selectedCategory),
    [projects, selectedCategory],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section id="projects" className="relative py-24 lg:py-28 px-6 lg:px-10 overflow-hidden">
      <SectionDivider className="absolute top-0 inset-x-0" />
      <SectionAmbientOrb
        offsetY={72}
        className="top-1/3 -left-28 w-[460px] h-[460px] rounded-full bg-violet-600/5 dark:bg-violet-500/8 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <TextSequence className="space-y-3 max-w-2xl" stagger={0.11}>
            <TextLine>
              <p className="text-xs font-medium text-[var(--accent)]">Featured Projects</p>
            </TextLine>
            <HeadingReveal
              as="h2"
              delay={0.08}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] text-balance"
            >
              Applied ML, cybersecurity classification, and RAG engineering
            </HeadingReveal>
            <TextLine>
              <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] leading-relaxed">
                Select any project to read the problem statement, approach, dataset details, and stack. Links and media stay editable from the Admin dashboard.
              </p>
            </TextLine>
          </TextSequence>

          <ScrollReveal direction="right" delay={0.1} distance={16} className="self-start">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--hairline)]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </ScrollReveal>
        </div>

        <div>
          {filtered.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] text-sm text-[var(--ink-muted)]">
              No projects published in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              <AnimatePresence mode="popLayout">
                {filtered.map((project, idx) => {
                  const gh = sanitizeUrl(project.githubUrl);
                  const demo = sanitizeUrl(project.liveDemoUrl);
                  const dir = idx % 2 === 0 ? -1 : 1;
                  const slideX = isMobile ? dir * 36 : dir * 68;
                  return (
                    <motion.article
                      key={project.id}
                      layout={!reduced}
                      initial={
                        reduced
                          ? undefined
                          : { opacity: 0, x: slideX, y: 20, scale: 0.96, rotate: dir * 1.4 }
                      }
                      whileInView={
                        reduced ? undefined : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
                      }
                      viewport={{ once: true, amount: 0.16 }}
                      exit={reduced ? undefined : { opacity: 0, scale: 0.95, y: -10 }}
                      transition={{
                        duration: 0.72,
                        delay: Math.min((idx % 2) * 0.12, 0.24),
                        ease: SCROLL_EASE,
                      }}
                      className="h-full"
                    >
                      <InteractiveCard variant="featured" className="group h-full rounded-2xl flex flex-col">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="relative aspect-[16/9] w-full overflow-hidden bg-[#0b1020] text-left cursor-pointer"
                        >
                          <ImageReveal delay={Math.min((idx % 2) * 0.08, 0.2)} className="w-full h-full">
                            <SafeImage
                              src={sanitizeUrl(project.imageUrl)}
                              alt={project.title}
                              fallbackTitle={project.title}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                            />
                          </ImageReveal>
                        </button>

                        <div className="p-6 flex flex-col flex-1 gap-4">
                          <div className="flex items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
                            <span>{project.category}</span>
                            {project.featured && (
                              <span className="font-mono text-[var(--accent)]">Featured</span>
                            )}
                          </div>

                          <div className="space-y-2">
                            <h3 className="font-display text-xl font-semibold text-[var(--ink)] tracking-tight">
                              {project.title}
                            </h3>
                            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                              {project.shortSummary}
                            </p>
                          </div>

                          {/* Staggered bidirectional technology icons */}
                          {project.technologies.length > 0 && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
                              {project.technologies.map((tech, tIdx) => {
                                const hasBrand = Boolean(resolveTechBrand(tech));
                                const techDir = tIdx % 2 === 0 ? -18 : 18;
                                return (
                                  <motion.span
                                    key={`${project.id}-${tech}`}
                                    initial={
                                      reduced
                                        ? undefined
                                        : { opacity: 0, x: techDir, rotate: techDir < 0 ? -8 : 8, scale: 0.85 }
                                    }
                                    whileInView={
                                      reduced ? undefined : { opacity: 1, x: 0, rotate: 0, scale: 1 }
                                    }
                                    viewport={{ once: true, amount: 0.2 }}
                                    whileHover={reduced ? undefined : { scale: 1.08, y: -1 }}
                                    transition={{
                                      duration: 0.56,
                                      delay: Math.min(0.12 + tIdx * 0.08, 0.56),
                                      ease: SCROLL_EASE,
                                    }}
                                    title={tech}
                                    className="inline-flex items-center gap-1.5"
                                  >
                                    {hasBrand && <TechLogo name={tech} size="sm" className="w-3.5 h-3.5 shrink-0" />}
                                    <span>{tech}</span>
                                    {tIdx < project.technologies.length - 1 && (
                                      <span aria-hidden="true" className="text-[var(--ink-muted)] pl-1">·</span>
                                    )}
                                  </motion.span>
                                );
                              })}
                            </div>
                          )}

                          <div className="mt-auto pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setActiveProject(project)}
                              className="btn-ghost-underline inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors cursor-pointer"
                            >
                              View Details
                              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                            </button>

                            <div className="flex items-center gap-4 text-xs font-medium text-[var(--ink-muted)]">
                              {gh && (
                                <a
                                  href={gh}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-ghost-underline inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors"
                                >
                                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                                  GitHub
                                </a>
                              )}
                              {demo && (
                                <a
                                  href={demo}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-ghost-underline inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                  Live Demo
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </InteractiveCard>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={reduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
              animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="sticky top-4 float-right mr-4 mt-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[16/9] w-full bg-[#0b1020] overflow-hidden">
                <SafeImage
                  src={sanitizeUrl(activeProject.imageUrl)}
                  alt={activeProject.title}
                  fallbackTitle={activeProject.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--accent)]">{activeProject.category}</p>
                  <h3 id="project-modal-title" className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                    {activeProject.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                    {activeProject.shortSummary}
                  </p>
                </div>

                {(activeProject.problemStatement || activeProject.solution) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[var(--hairline)]">
                    {activeProject.problemStatement && (
                      <div className="space-y-2">
                        <h4 className="font-display text-sm font-semibold text-[var(--ink)]">Problem Statement</h4>
                        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                          {activeProject.problemStatement}
                        </p>
                      </div>
                    )}
                    {activeProject.solution && (
                      <div className="space-y-2">
                        <h4 className="font-display text-sm font-semibold text-[var(--ink)]">Engineering Solution</h4>
                        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                          {activeProject.solution}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeProject.datasetInfo && (
                  <div className="pt-4 border-t border-[var(--hairline)] text-sm">
                    <span className="font-medium text-[var(--ink)]">Dataset: </span>
                    <span className="text-[var(--ink-muted)]">{activeProject.datasetInfo}</span>
                  </div>
                )}

                {activeProject.highlights.length > 0 && (
                  <div className="space-y-2.5 pt-4 border-t border-[var(--hairline)]">
                    <h4 className="font-display text-sm font-semibold text-[var(--ink)]">Key Highlights</h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[var(--ink-secondary)]">
                      {activeProject.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-[var(--accent)] mt-0.5">—</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeProject.technologies.length > 0 && (
                  <div className="pt-4 border-t border-[var(--hairline)] space-y-2.5">
                    <h4 className="font-display text-sm font-semibold text-[var(--ink)]">Technologies</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-secondary)]">
                      {activeProject.technologies.map((tech) => {
                        const hasBrand = Boolean(resolveTechBrand(tech));
                        return (
                          <span key={tech} className="inline-flex items-center gap-1.5">
                            {hasBrand && <TechLogo name={tech} size="sm" />}
                            <span>{tech}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-5 border-t border-[var(--hairline)] flex flex-wrap items-center gap-3">
                  {sanitizeUrl(activeProject.githubUrl) && (
                    <MagneticButton
                      href={sanitizeUrl(activeProject.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                    >
                      <Github className="w-4 h-4" /> GitHub Repository
                    </MagneticButton>
                  )}
                  {sanitizeUrl(activeProject.liveDemoUrl) && (
                    <MagneticButton
                      href={sanitizeUrl(activeProject.liveDemoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                    >
                      <ExternalLink className="w-4 h-4" /> Live Demo
                    </MagneticButton>
                  )}
                  {!sanitizeUrl(activeProject.githubUrl) && !sanitizeUrl(activeProject.liveDemoUrl) && (
                    <p className="text-xs text-[var(--ink-muted)]">
                      Repository and live demo links can be added anytime from the Admin dashboard.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
