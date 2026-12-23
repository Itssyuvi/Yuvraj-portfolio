import { Moon, Sun } from 'lucide-react';
import { ScrollReveal, SectionDivider } from './ScrollReveal.tsx';
import type { ProfileConfig } from '../types/portfolio.ts';

interface FooterProps {
  profile: ProfileConfig;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigateAdmin: () => void;
}

export function Footer({ profile, theme, onToggleTheme, onNavigateAdmin }: FooterProps) {
  return (
    <footer className="relative px-6 lg:px-10 py-10 overflow-hidden">
      <SectionDivider className="absolute top-0 inset-x-0" align="center" />
      <ScrollReveal direction="up" distance={12} duration={0.45}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#about" className="hover:text-[var(--ink)] transition-colors">About</a>
            <a href="#projects" className="hover:text-[var(--ink)] transition-colors">Projects</a>
            <a href="#learning" className="hover:text-[var(--ink)] transition-colors">Learning</a>
            <a href="#contact" className="hover:text-[var(--ink)] transition-colors">Contact</a>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
}
