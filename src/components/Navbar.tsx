import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';

interface NavbarProps {
  onNavigateAdmin: () => void;
  brandName: string;
}

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'projects', label: 'Projects' },
  { id: 'learning', label: 'Learning' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ onNavigateAdmin, brandName }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('about');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const offsets = NAV_LINKS.map((link) => {
        const el = document.getElementById(link.id);
        if (!el) return { id: link.id, top: Number.POSITIVE_INFINITY };
        return { id: link.id, top: Math.abs(el.getBoundingClientRect().top - 140) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0] && offsets[0].top < 620) {
        setActiveId(offsets[0].id);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[var(--canvas)]/92 backdrop-blur-md border-b border-[var(--hairline)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progressX, transformOrigin: 'left center' }}
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[1.5px] bg-[var(--accent)]/80"
      />
      <div className="max-w-7xl mx-auto h-16 px-6 lg:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-muted)]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[var(--ink)] ${
                  isActive ? 'text-[var(--ink)]' : ''
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[var(--accent)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="hidden md:inline-flex items-center px-4 py-2 rounded-lg btn-primary-premium btn-sweep text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97]"
          >
            Admin
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[var(--hairline-strong)] text-[var(--ink)]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-b border-[var(--hairline)] bg-[var(--surface)] px-6 py-4"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-base font-medium text-[var(--ink)] border-b border-[var(--hairline)] last:border-b-0"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateAdmin();
                }}
                className="mt-3 w-full py-3 rounded-lg bg-[var(--accent)] text-white text-sm font-medium"
              >
                Admin
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
