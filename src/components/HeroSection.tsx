import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, Download, Github, Linkedin, Moon, Sun } from 'lucide-react';
import { NeuralHeroScene } from './NeuralHeroScene.tsx';
import { MagneticButton } from './MagneticButton.tsx';
import { SCROLL_EASE } from './ScrollReveal.tsx';
import { TechLogo } from './TechLogo.tsx';
import { useIsMobile } from '../hooks/useScrollInView.ts';
import { sanitizeUrl } from '../lib/portfolioService.ts';
import type { ProfileConfig } from '../types/portfolio.ts';

interface HeroSectionProps {
  profile: ProfileConfig;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function HeroSection({ profile, theme, onToggleTheme }: HeroSectionProps) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const [resumeNotice, setResumeNotice] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Subtle GPU-composited parallax layers on hero scroll exit
  const orbOneY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 48 : 110]);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? -36 : -84]);
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 24 : 58]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, isMobile ? 0.98 : 0.95]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 16 : 36]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const githubUrl = sanitizeUrl(profile.githubUrl);
  const linkedinUrl = sanitizeUrl(profile.linkedinUrl);
  const leetcodeUrl = sanitizeUrl(profile.leetcodeUrl);
  const resumeUrl = sanitizeUrl(profile.resumeUrl);

  const fadeProps = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
      };

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative min-h-[100svh] flex flex-col justify-center pt-20 pb-12 px-6 lg:px-10 overflow-hidden"
    >
      {/* Subtle radial ambient lighting with smooth parallax depth */}
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { y: orbOneY }}
        className="pointer-events-none absolute -top-32 left-1/4 w-[540px] h-[540px] rounded-full bg-blue-600/8 dark:bg-blue-600/12 blur-[120px] will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { y: orbTwoY }}
        className="pointer-events-none absolute bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-violet-600/6 dark:bg-violet-600/10 blur-[120px] will-change-transform"
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left typographic column */}
        <motion.div
          style={reduced ? undefined : { y: copyY, opacity: copyOpacity }}
          className="lg:col-span-6 space-y-6 will-change-transform"
        >
          <motion.div
            {...fadeProps}
            transition={{ duration: 0.45, ease: SCROLL_EASE }}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide text-[var(--accent)]"
          >
            <span>{profile.name}</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
            <span className="text-[var(--ink-muted)]">
              {profile.statusLabel || 'Open to AI/ML Opportunities'}
            </span>
          </motion.div>

          <motion.h1
            {...fadeProps}
            transition={{ duration: 0.56, delay: 0.06, ease: SCROLL_EASE }}
            className="font-display font-semibold tracking-[-0.03em] leading-[1.06] text-[var(--ink)] text-balance"
            style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)' }}
          >
            {profile.heroHeading}
          </motion.h1>

          <motion.p
            {...fadeProps}
            transition={{ duration: 0.52, delay: 0.12, ease: SCROLL_EASE }}
            className="text-lg font-medium text-[var(--ink-secondary)] max-w-xl leading-relaxed"
          >
            {profile.heroSubheading}
          </motion.p>

          <motion.p
            {...fadeProps}
            transition={{ duration: 0.52, delay: 0.16, ease: SCROLL_EASE }}
            className="text-sm sm:text-[15px] text-[var(--ink-muted)] max-w-xl leading-relaxed"
          >
            {profile.title}
          </motion.p>

          <motion.div
            {...fadeProps}
            transition={{ duration: 0.52, delay: 0.22, ease: SCROLL_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MagneticButton href="#projects" variant="primary" className="group">
              <span>View My Projects</span>
              <ArrowDownRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </MagneticButton>

            {resumeUrl ? (
              <MagneticButton
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={profile.resumeFilename || 'Yuvraj-Yadav-Resume.pdf'}
                variant="secondary"
                className="group"
              >
                <Download
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
                <span>Download Resume</span>
              </MagneticButton>
            ) : (
              <MagneticButton
                onClick={() => setResumeNotice((v) => !v)}
                variant="secondary"
                className="group"
              >
                <Download
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
                <span>Download Resume</span>
              </MagneticButton>
            )}

            <div className="flex items-center gap-2 pl-1">
              {githubUrl && (
                <MagneticButton
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  ariaLabel="GitHub profile"
                  variant="icon"
                  className="group"
                  magneticStrength={0.22}
                >
                  <Github
                    className="w-4 h-4 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </MagneticButton>
              )}
              {linkedinUrl && (
                <MagneticButton
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  ariaLabel="LinkedIn profile"
                  variant="icon"
                  className="group"
                  magneticStrength={0.22}
                >
                  <Linkedin
                    className="w-4 h-4 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </MagneticButton>
              )}
              {leetcodeUrl && (
                <MagneticButton
                  href={leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  ariaLabel="LeetCode profile"
                  variant="icon"
                  className="group"
                  magneticStrength={0.22}
                >
                  <TechLogo
                    name="LeetCode"
                    size="sm"
                    className="w-4 h-4 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110"
                  />
                </MagneticButton>
              )}
            </div>
          </motion.div>

          {resumeNotice && !resumeUrl && (
            <p className="text-xs text-[var(--ink-muted)] max-w-md pt-1">
              A downloadable resume PDF hasn&apos;t been uploaded yet. You can upload one from the{' '}
              <span className="text-[var(--ink)] font-medium">Admin</span> dashboard under Profile &amp; About.
            </p>
          )}
        </motion.div>

        {/* Right Three.js 3D Neural Tensor Core viewport with gentle parallax settle */}
        <motion.div
          initial={reduced ? undefined : { opacity: 0, scale: 0.96 }}
          animate={reduced ? undefined : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.14, ease: SCROLL_EASE }}
          style={reduced ? undefined : { y: sceneY, scale: sceneScale }}
          className="lg:col-span-6 relative h-[360px] sm:h-[440px] lg:h-[520px] w-full will-change-transform"
        >
          <NeuralHeroScene theme={theme} className="rounded-2xl" />
        </motion.div>
      </div>

      {/* Quiet utility strip below hero split */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 12 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.3, ease: SCROLL_EASE }}
        className="relative z-10 max-w-7xl w-full mx-auto mt-10 pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>{profile.position}</span>
          <span aria-hidden="true">·</span>
          <span>Python · Machine Learning · Generative AI · React.js</span>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--hairline)] hover:border-[var(--hairline-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </motion.div>
    </section>
  );
}
