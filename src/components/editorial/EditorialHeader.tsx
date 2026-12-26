import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Moon, Search, Sun, Volume2, VolumeX } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile.config';
import { RouteView, ThemeMode } from '../../types/portfolio';

interface EditorialHeaderProps {
  route: RouteView;
  inShowcase?: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenCommand: () => void;
}

const NAV_LINKS: Array<{ id: RouteView; label: string }> = [
  { id: 'home', label: 'HOME' },
  { id: 'work', label: 'WORK' },
  { id: 'about', label: 'ABOUT' },
  { id: 'contact', label: 'CONTACT' }
];

export const EditorialHeader: React.FC<EditorialHeaderProps> = ({
  route,
  inShowcase = false,
  onNavigate,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onOpenCommand
}) => {
  const [hidden, setHidden] = useState(false);
  const [istTime, setIstTime] = useState('');

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const curr = window.scrollY;
      if (curr > 90 && curr > lastY + 6) {
        setHidden(true);
      } else if (curr < lastY - 6 || curr < 60) {
        setHidden(false);
      }
      lastY = curr;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(now);
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('IST');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(id);
  }, []);

  const darkBarClass = 'glass-editorial';

  const minimalLuxuryNav = route === 'home';
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      } ${
        minimalLuxuryNav
          ? 'border-b border-[#c9a66b]/15 bg-[#0b0a09]/65 backdrop-blur-md'
          : ''
      }`}
    >
      {/* Smooth Spring Scroll Progress Indicator */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b]"
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 md:px-10">
        {/* Left Monogram + Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home', undefined, 'Home')}
          className={`${
            minimalLuxuryNav
              ? 'flex shrink-0 items-center gap-2 px-0.5 py-1 text-[#f5f0e6]'
              : `${darkBarClass} flex shrink-0 items-center gap-2 rounded-full px-2 py-1 sm:gap-2.5 sm:px-3 sm:py-1.5`
          } transition hover:opacity-90 cursor-pointer`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-bold ${
              inShowcase
                ? 'bg-[#D4AF37] text-[#030B10]'
                : minimalLuxuryNav
                  ? 'border border-[#c9a66b]/60 bg-[#14110f] text-[#e8cc93]'
                  : 'bg-[var(--ink)] text-[var(--bg)]'
            }`}
          >
            {PROFILE_CONFIG.monogram}
          </span>
          <span
            className={`font-display text-base font-medium hidden sm:inline ${
              inShowcase ? 'text-[#F5F5F5]' : 'text-[var(--ink)]'
            }`}
          >
            {PROFILE_CONFIG.brandWordmark}
          </span>
        </button>

        {/* Center Nav */}
        <nav
          className={
            minimalLuxuryNav
              ? 'flex items-center gap-0.5 sm:gap-6'
              : `${darkBarClass} flex items-center gap-0.5 rounded-full p-1 sm:gap-1`
          }
        >
          {NAV_LINKS.map((item) => {
            const isWorkActive =
              item.id === 'work' && (inShowcase || route === 'work' || route === 'case-study');
            const isHomeActive = item.id === 'home' && route === 'home' && !inShowcase;
            const isOtherActive = item.id !== 'home' && item.id !== 'work' && route === item.id;
            const active = isWorkActive || isHomeActive || isOtherActive;

            if (minimalLuxuryNav) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id, undefined, item.label)}
                  className={`relative px-1.5 py-1 font-space text-[10px] tracking-[0.08em] transition cursor-pointer sm:px-2 sm:text-xs sm:tracking-[0.14em] ${
                    active
                      ? 'font-semibold text-[#e8cc93]'
                      : 'text-[#a89f91] hover:text-[#f5f0e6]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-1.5 -bottom-0.5 h-[1px] bg-gradient-to-r from-transparent via-[#c9a66b] to-transparent sm:inset-x-2" />
                  )}
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id, undefined, item.label)}
                className={`rounded-full px-2 py-1 font-mono-tech text-[10px] tracking-[0.08em] transition cursor-pointer sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.14em] ${
                  isWorkActive
                    ? 'border border-[#e8cc93]/80 bg-[#14110f]/90 font-semibold text-[#e8cc93] shadow-[0_0_16px_rgba(201,166,107,0.35)]'
                    : active
                      ? 'bg-[var(--ink)] font-semibold text-[var(--bg)]'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            className={`${darkBarClass} hidden xl:inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono-tech text-[11px] hover:border-[var(--accent)] cursor-pointer ${
              inShowcase ? 'text-[#A8B2BA] hover:text-[#F5F5F5]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            title="Open Command Palette (Ctrl/Cmd + K)"
          >
            <span>{istTime}</span>
            <span className="opacity-40">·</span>
            <Search className="h-3 w-3 text-[#D4AF37]" />
            <span>⌘K</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`${darkBarClass} rounded-full p-1.5 transition hover:border-[var(--accent)] cursor-pointer sm:p-2 ${
              inShowcase ? 'text-[#A8B2BA] hover:text-[#F5F5F5]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            title={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#D4AF37] sm:h-4 sm:w-4" /> : <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          </button>

          <button
            type="button"
            data-cursor={theme === 'dark' ? 'DAY' : 'NIGHT'}
            onClick={onToggleTheme}
            className={`${darkBarClass} rounded-full p-1.5 transition hover:border-[var(--accent)] cursor-pointer sm:p-2 ${
              inShowcase ? 'text-[#A8B2BA] hover:text-[#F5F5F5]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light paper theme' : 'Switch to dark obsidian theme'}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-[#D4AF37] sm:h-4 sm:w-4" /> : <Moon className="h-3.5 w-3.5 text-[#D4AF37] sm:h-4 sm:w-4" />}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact', undefined, 'Contact')}
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FFCA55] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[#030B10] transition hover:opacity-90 cursor-pointer"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#030B10]" />
            Let&apos;s talk
          </button>
        </div>
      </div>
    </header>
  );
};
