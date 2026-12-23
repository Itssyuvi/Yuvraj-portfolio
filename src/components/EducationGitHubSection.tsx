import { useEffect, useState } from 'react';
import { ExternalLink, GitFork, Github, Star, RefreshCw } from 'lucide-react';
import {
  HeadingReveal,
  ScrollReveal,
  SectionAmbientOrb,
  SectionDivider,
  StaggerGroup,
  StaggerItem,
  TextLine,
  TextSequence,
} from './ScrollReveal.tsx';
import { InteractiveCard } from './InteractiveCard.tsx';
import { TechLogo } from './TechLogo.tsx';
import { sanitizeUrl } from '../lib/portfolioService.ts';
import type {
  CertificationItem,
  EducationItem,
  GitHubPayload,
  ProfileConfig,
} from '../types/portfolio.ts';

interface EducationGitHubSectionProps {
  profile: ProfileConfig;
  education: EducationItem[];
  certifications: CertificationItem[];
}

export function EducationGitHubSection({
  profile,
  education,
  certifications,
}: EducationGitHubSectionProps) {
  const username = (profile.githubUsername || 'Itssyuvi').trim();
  const [ghData, setGhData] = useState<GitHubPayload | null>(null);
  const [ghLoading, setGhLoading] = useState(true);
  const [ghError, setGhError] = useState('');

  const loadGitHub = async () => {
    if (!username) {
      setGhLoading(false);
      return;
    }
    setGhLoading(true);
    setGhError('');
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(username)}`);
      if (!res.ok) {
        setGhError('Live GitHub stats are temporarily unavailable. Visit the profile directly below.');
        setGhData(null);
        return;
      }
      const data = (await res.json()) as GitHubPayload;
      setGhData(data);
    } catch {
      setGhError('Unable to reach GitHub right now.');
      setGhData(null);
    } finally {
      setGhLoading(false);
    }
  };

  useEffect(() => {
    loadGitHub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const ghProfileUrl = sanitizeUrl(ghData?.profile.htmlUrl || profile.githubUrl || `https://github.com/${username}`);
  const leetcodeUrl = sanitizeUrl(profile.leetcodeUrl);

  return (
    <section className="relative py-24 lg:py-28 px-6 lg:px-10 overflow-hidden">
      <SectionDivider className="absolute top-0 inset-x-0" />
      <SectionAmbientOrb
        offsetY={54}
        className="bottom-16 -right-24 w-[400px] h-[400px] rounded-full bg-cyan-500/5 dark:bg-cyan-400/7 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-24">
        {/* Education & Certifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <TextSequence className="lg:col-span-4 space-y-3" stagger={0.11}>
            <TextLine>
              <p className="text-xs font-medium text-[var(--accent)]">Education</p>
            </TextLine>
            <HeadingReveal
              as="h2"
              delay={0.08}
              className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]"
            >
              Academic foundation
            </HeadingReveal>
            <TextLine>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Institution details, graduation year, coursework, and verified certifications stay editable through the Admin dashboard.
              </p>
            </TextLine>
          </TextSequence>

          <ScrollReveal direction="right" delay={0.08} className="lg:col-span-8 space-y-6">
            {education.map((edu) => (
              <InteractiveCard
                key={edu.id}
                variant="surface"
                className="rounded-2xl p-6 sm:p-8"
              >
                <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                    {edu.degree}
                  </h3>
                  {edu.graduationYear && (
                    <span className="font-mono text-xs text-[var(--ink-muted)]">
                      {edu.graduationYear}
                    </span>
                  )}
                </div>

                {edu.institution && (
                  <p className="text-sm font-medium text-[var(--ink-secondary)]">{edu.institution}</p>
                )}

                {edu.description && (
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{edu.description}</p>
                )}

                {edu.coursework.length > 0 && (
                  <div className="pt-4 border-t border-[var(--hairline)] text-sm">
                    <span className="font-medium text-[var(--ink)]">Relevant coursework: </span>
                    <StaggerGroup className="inline" stagger={0.04} delayChildren={0.06}>
                      {edu.coursework.map((course, idx) => (
                        <StaggerItem key={`${edu.id}-${course}`} variant="left" className="inline">
                          <span className="text-[var(--ink-muted)]">{course}</span>
                          {idx < edu.coursework.length - 1 && (
                            <span aria-hidden="true" className="text-[var(--ink-muted)]"> · </span>
                          )}
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  </div>
                )}

                {edu.achievements.length > 0 && (
                  <ul className="pt-2 space-y-1 text-sm text-[var(--ink-secondary)]">
                    {edu.achievements.map((a, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[var(--accent)]">—</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                )}
                </div>
              </InteractiveCard>
            ))}

            {certifications.length > 0 && (
              <div className="pt-4 space-y-3">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  Certifications &amp; Additional Learning
                </h3>
                <StaggerGroup
                  className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]"
                  stagger={0.06}
                >
                  {certifications.map((cert) => {
                    const url = sanitizeUrl(cert.credentialUrl);
                    return (
                      <StaggerItem key={cert.id} variant="left">
                        <div className="py-4 flex flex-wrap items-baseline justify-between gap-4">
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold text-[var(--ink)]">{cert.title}</p>
                            <p className="text-xs text-[var(--ink-muted)]">
                              {[cert.issuer, cert.issueDate].filter(Boolean).join(' · ') || 'Additional learning'}
                            </p>
                            {cert.description && (
                              <p className="text-xs text-[var(--ink-secondary)] pt-1">{cert.description}</p>
                            )}
                          </div>
                          {url && (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                            >
                              View credential <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              </div>
            )}
          </ScrollReveal>
        </div>

        {/* GitHub & Developer Activity */}
        <div className="pt-16 border-t border-[var(--hairline)] space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <TextSequence className="space-y-2" stagger={0.1}>
              <TextLine>
                <p className="text-xs font-medium text-[var(--accent)]">GitHub &amp; Developer Activity</p>
              </TextLine>
              <HeadingReveal
                as="h2"
                delay={0.08}
                className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]"
              >
                Open repositories &amp; coding activity
              </HeadingReveal>
            </TextSequence>

            <ScrollReveal direction="right" delay={0.1} distance={14} className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={loadGitHub}
                disabled={ghLoading}
                className="btn-secondary-premium ui-gradient-border group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer disabled:opacity-50 active:scale-[0.97]"
              >
                <RefreshCw className={`w-3.5 h-3.5 transition-transform duration-300 ${ghLoading ? 'animate-spin' : 'group-hover:rotate-90'}`} />
                Refresh
              </button>
              {ghProfileUrl && (
                <a
                  href={ghProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary-premium btn-sweep ui-gradient-border inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--ink)] active:scale-[0.97]"
                >
                  <Github className="w-4 h-4" />
                  @{username}
                </a>
              )}
              {leetcodeUrl && (
                <a
                  href={leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary-premium btn-sweep ui-gradient-border group inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--ink)] active:scale-[0.97]"
                >
                  <TechLogo name="LeetCode" size="sm" className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
                  LeetCode · @{profile.leetcodeUsername || 'raj0502'}
                </a>
              )}
            </ScrollReveal>
          </div>

          {ghLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] animate-pulse"
                />
              ))}
            </div>
          ) : ghError || !ghData ? (
            <ScrollReveal direction="scale" className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-8 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-[var(--ink)]">
                  GitHub profile · @{username}
                </p>
                <p className="text-sm text-[var(--ink-muted)]">
                  {ghError || 'Live repository data is currently unavailable.'}
                </p>
              </div>
              {ghProfileUrl && (
                <a
                  href={ghProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors"
                >
                  Open GitHub <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </ScrollReveal>
          ) : (
            <div className="space-y-8">
              {/* Stats row */}
              <StaggerGroup className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-8 border-b border-[var(--hairline)]" stagger={0.07}>
                <StaggerItem variant="scale">
                  <p className="text-xs text-[var(--ink-muted)]">Public Repositories</p>
                  <p className="font-display text-2xl font-semibold text-[var(--ink)] font-mono mt-1">
                    {ghData.profile.publicRepos}
                  </p>
                </StaggerItem>
                <StaggerItem variant="scale">
                  <p className="text-xs text-[var(--ink-muted)]">Followers</p>
                  <p className="font-display text-2xl font-semibold text-[var(--ink)] font-mono mt-1">
                    {ghData.profile.followers}
                  </p>
                </StaggerItem>
                <StaggerItem variant="scale">
                  <p className="text-xs text-[var(--ink-muted)]">Following</p>
                  <p className="font-display text-2xl font-semibold text-[var(--ink)] font-mono mt-1">
                    {ghData.profile.following}
                  </p>
                </StaggerItem>
                <StaggerItem variant="scale">
                  <p className="text-xs text-[var(--ink-muted)]">Languages</p>
                  <p className="text-sm font-medium text-[var(--ink)] mt-2 truncate">
                    {ghData.languageBreakdown.length > 0
                      ? ghData.languageBreakdown.map((l) => l.language).join(' · ')
                      : 'Updating'}
                  </p>
                </StaggerItem>
              </StaggerGroup>

              {/* Repositories + Recent Events */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8">
                  <h3 className="font-display text-sm font-semibold text-[var(--ink)] mb-4">
                    Recent Repositories
                  </h3>
                  {ghData.repos.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)]">No public repositories listed yet.</p>
                  ) : (
                    <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-4" stagger={0.095}>
                      {ghData.repos.map((repo, idx) => (
                        <StaggerItem key={repo.id} variant={idx % 2 === 0 ? 'left' : 'right'}>
                          <InteractiveCard variant="surface" className="group h-full rounded-xl">
                            <a
                              href={sanitizeUrl(repo.htmlUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-full p-5 flex flex-col gap-2"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="font-display text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] truncate transition-colors">
                                  {repo.name}
                                </span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </div>
                              <p className="text-xs text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                                {repo.description || 'Repository source code and documentation.'}
                              </p>
                              <div className="mt-auto pt-3 flex items-center gap-4 text-xs text-[var(--ink-secondary)] font-mono">
                                <span>{repo.language}</span>
                                <span className="inline-flex items-center gap-1">
                                  <Star className="w-3 h-3" /> {repo.stargazersCount}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <GitFork className="w-3 h-3" /> {repo.forksCount}
                                </span>
                              </div>
                            </a>
                          </InteractiveCard>
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  )}
                </div>

                <div className="lg:col-span-4">
                  <h3 className="font-display text-sm font-semibold text-[var(--ink)] mb-4">
                    Recent Activity
                  </h3>
                  {ghData.events.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)]">No recent public events recorded.</p>
                  ) : (
                    <StaggerGroup
                      className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]"
                      stagger={0.08}
                    >
                      {ghData.events.slice(0, 6).map((ev) => (
                        <StaggerItem key={ev.id} variant="right">
                          <div className="py-3 text-xs space-y-0.5">
                            <p className="font-medium text-[var(--ink)]">{ev.detail}</p>
                            <p className="text-[var(--ink-muted)] truncate font-mono">
                              {ev.repoName} · {ev.createdAt.slice(0, 10)}
                            </p>
                          </div>
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
