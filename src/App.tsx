import { useEffect, useState, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Navbar } from './components/Navbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { AboutSection } from './components/AboutSection.tsx';
import { ExpertiseSection } from './components/ExpertiseSection.tsx';
import { ProjectsSection } from './components/ProjectsSection.tsx';
import { LearningLabSection } from './components/LearningLabSection.tsx';
import { EducationGitHubSection } from './components/EducationGitHubSection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { Footer } from './components/Footer.tsx';
import { CursorSpotlight } from './components/CursorSpotlight.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';
import { testFirestoreConnection } from './lib/firebase.ts';
import { fetchPublicPortfolio } from './lib/portfolioService.ts';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio.ts';
import type { PortfolioSnapshot } from './types/portfolio.ts';

function getInitialTheme(): 'dark' | 'light' {
  try {
    const saved = window.localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export default function App() {
  const [route, setRoute] = useState<'public' | 'admin'>(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'public',
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);
  const [portfolio, setPortfolio] = useState<PortfolioSnapshot>(DEFAULT_PORTFOLIO);

  const loadPortfolio = useCallback(async () => {
    const data = await fetchPublicPortfolio();
    setPortfolio(data);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    testFirestoreConnection();
    loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/admin') ? 'admin' : 'public');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (target: 'public' | 'admin') => {
    const path = target === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (target === 'public') {
      loadPortfolio();
    }
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {route === 'admin' ? (
          <AdminDashboard
            onBackToPortfolio={() => navigate('public')}
            onPortfolioChanged={loadPortfolio}
          />
        ) : (
          <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
            <CursorSpotlight />
            <Navbar
              brandName={portfolio.profile.name}
              onNavigateAdmin={() => navigate('admin')}
            />
            <main>
              <HeroSection
                profile={portfolio.profile}
                theme={theme}
                onToggleTheme={toggleTheme}
              />
              <AboutSection
                profile={portfolio.profile}
                journey={portfolio.journey}
              />
              <ExpertiseSection skills={portfolio.skills} />
              <ProjectsSection projects={portfolio.projects} />
              <LearningLabSection updates={portfolio.learningUpdates} />
              <EducationGitHubSection
                profile={portfolio.profile}
                education={portfolio.education}
                certifications={portfolio.certifications}
              />
              <ContactSection profile={portfolio.profile} />
            </main>
            <Footer
              profile={portfolio.profile}
              theme={theme}
              onToggleTheme={toggleTheme}
              onNavigateAdmin={() => navigate('admin')}
            />
          </div>
        )}
      </MotionConfig>
    </ErrorBoundary>
  );
}
