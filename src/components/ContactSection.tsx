import { useState } from 'react';
import { Github, Linkedin, Mail, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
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
import { MagneticButton } from './MagneticButton.tsx';
import { TechLogo } from './TechLogo.tsx';
import { sanitizeUrl, submitContactMessage } from '../lib/portfolioService.ts';
import type { ProfileConfig } from '../types/portfolio.ts';

interface ContactSectionProps {
  profile: ProfileConfig;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const githubUrl = sanitizeUrl(profile.githubUrl);
  const linkedinUrl = sanitizeUrl(profile.linkedinUrl);
  const leetcodeUrl = sanitizeUrl(profile.leetcodeUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);
    setSubmitting(true);

    try {
      const validateRes = await fetch('/api/contact/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      const validation = (await validateRes.json()) as {
        ok?: boolean;
        blocked?: boolean;
        error?: string;
        sanitized?: { name: string; email: string; subject: string; message: string };
      };

      if (!validateRes.ok || !validation.ok) {
        setError(validation.error || 'Please check your message details and try again.');
        return;
      }

      if (!validation.blocked && validation.sanitized) {
        await submitContactMessage(validation.sanitized);
      }

      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Unable to send your message right now. You can also reach out directly via email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative py-24 lg:py-28 px-6 lg:px-10 overflow-hidden">
      <SectionDivider className="absolute top-0 inset-x-0" align="center" />
      <SectionAmbientOrb
        offsetY={50}
        className="-bottom-24 left-1/4 w-[480px] h-[480px] rounded-full bg-blue-600/5 dark:bg-blue-500/8 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-6">
          <TextSequence className="space-y-3" stagger={0.11}>
            <TextLine>
              <p className="text-xs font-medium text-[var(--accent)]">Contact</p>
            </TextLine>
            <HeadingReveal
              as="h2"
              delay={0.08}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] text-balance"
            >
              Let's Build Something Intelligent.
            </HeadingReveal>
            <TextLine>
              <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] leading-relaxed">
                I&apos;m always interested in discussing AI, Machine Learning, Generative AI, and innovative technology projects.
              </p>
            </TextLine>
          </TextSequence>

          <StaggerGroup className="pt-4 space-y-3 border-t border-[var(--hairline)] text-sm" stagger={0.11} delayChildren={0.16}>
            {profile.email && (
              <StaggerItem variant="left">
                <a
                  href={`mailto:${profile.email}`}
                  className="group flex items-center gap-3 py-2 text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors duration-250"
                >
                  <Mail className="w-4 h-4 shrink-0 transition-transform duration-250 group-hover:scale-110 group-hover:-rotate-6" aria-hidden="true" />
                  <span className="break-all">{profile.email}</span>
                </a>
              </StaggerItem>
            )}
            {linkedinUrl && (
              <StaggerItem variant="left">
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 py-2 text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors duration-250"
                >
                  <Linkedin className="w-4 h-4 shrink-0 transition-transform duration-250 group-hover:scale-110 group-hover:rotate-6" aria-hidden="true" />
                  <span>LinkedIn · Yuvraj Yadav</span>
                </a>
              </StaggerItem>
            )}
            {githubUrl && (
              <StaggerItem variant="left">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 py-2 text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors duration-250"
                >
                  <Github className="w-4 h-4 shrink-0 transition-transform duration-250 group-hover:scale-110 group-hover:-rotate-6" aria-hidden="true" />
                  <span>GitHub · @{profile.githubUsername || 'Itssyuvi'}</span>
                </a>
              </StaggerItem>
            )}
            {leetcodeUrl && (
              <StaggerItem variant="left">
                <a
                  href={leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 py-2 text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors duration-250"
                >
                  <TechLogo name="LeetCode" size="sm" className="w-4 h-4 shrink-0 transition-transform duration-250 group-hover:scale-110 group-hover:rotate-6" />
                  <span>LeetCode · @{profile.leetcodeUsername || 'raj0502'}</span>
                </a>
              </StaggerItem>
            )}
          </StaggerGroup>
        </div>

        <ScrollReveal direction="right" delay={0.1} className="lg:col-span-7">
          <InteractiveCard variant="surface" className="rounded-2xl">
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-8 space-y-5"
            >
            {/* Hidden spam honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--ink)] mb-1.5">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--ink)] mb-1.5">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={180}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-sm font-medium text-[var(--ink)] mb-1.5">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={180}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Project inquiry, collaboration, or opportunity"
                className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--ink)] mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                required
                minLength={10}
                maxLength={4000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a brief note about what you'd like to discuss..."
                className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {sent && (
              <div role="status" className="flex items-start gap-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-700 dark:text-cyan-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Thank you for reaching out — your message has been saved securely.</span>
              </div>
            )}

            <MagneticButton
              type="submit"
              disabled={submitting}
              variant="primary"
              className="group"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                </>
              ) : sent ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Sent!
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span>Send Message</span>
                </>
              )}
            </MagneticButton>
            </form>
          </InteractiveCard>
        </ScrollReveal>
      </div>
    </section>
  );
}
