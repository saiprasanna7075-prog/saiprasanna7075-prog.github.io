import React, { useEffect, useState } from 'react';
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

  const darkBarClass = inShowcase
    ? 'bg-[#030B10]/72 backdrop-blur-xl border border-[#D4AF37]/25 text-[#F5F5F5]'
    : 'glass-editorial';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
        hidden && !inShowcase ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 md:px-8">
        {/* Left Monogram + Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home', undefined, 'Home')}
          className={`${darkBarClass} flex items-center gap-2.5 rounded-full px-3 py-1.5 transition hover:border-[var(--accent)] cursor-pointer`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-bold ${
              inShowcase ? 'bg-[#D4AF37] text-[#030B10]' : 'bg-[var(--ink)] text-[var(--bg)]'
            }`}
          >
            {PROFILE_CONFIG.monogram}
          </span>
          <span
            className={`font-display text-sm font-semibold hidden sm:inline ${
              inShowcase ? 'text-[#F5F5F5]' : 'text-[var(--ink)]'
            }`}
          >
            {PROFILE_CONFIG.brandWordmark}
          </span>
        </button>

        {/* Center Nav Pill */}
        <nav className={`${darkBarClass} flex items-center gap-1 rounded-full p-1`}>
          {NAV_LINKS.map((item) => {
            const isWorkActive =
              item.id === 'work' && (inShowcase || route === 'work' || route === 'case-study');
            const isHomeActive = item.id === 'home' && route === 'home' && !inShowcase;
            const isOtherActive = item.id !== 'home' && item.id !== 'work' && route === item.id;
            const active = isWorkActive || isHomeActive || isOtherActive;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id, undefined, item.label)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.14em] transition cursor-pointer ${
                  isWorkActive && inShowcase
                    ? 'border border-[#00E5FF] bg-[#041525]/90 font-semibold text-[#00E5FF] shadow-[0_0_18px_rgba(0,229,255,0.45)]'
                    : isWorkActive
                      ? 'border border-[#FFCA55] bg-[#07151C]/90 font-semibold text-[#FFCA55] shadow-[0_0_16px_rgba(255,202,85,0.42)]'
                      : active
                        ? 'bg-[var(--ink)] font-semibold text-[var(--bg)]'
                        : inShowcase
                          ? 'text-[#A8B4C4] hover:text-[#F5F7FA]'
                          : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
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
            className={`${darkBarClass} rounded-full p-2 transition hover:border-[var(--accent)] cursor-pointer ${
              inShowcase ? 'text-[#A8B2BA] hover:text-[#F5F5F5]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            title={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-[#D4AF37]" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            data-cursor={theme === 'dark' ? 'DAY' : 'NIGHT'}
            onClick={onToggleTheme}
            className={`${darkBarClass} rounded-full p-2 transition hover:border-[var(--accent)] cursor-pointer ${
              inShowcase ? 'text-[#A8B2BA] hover:text-[#F5F5F5]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light paper theme' : 'Switch to dark obsidian theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#D4AF37]" /> : <Moon className="h-4 w-4 text-[#D4AF37]" />}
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
