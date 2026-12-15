import React, { useEffect, useState } from 'react';
import { Moon, Search, Sun, Volume2, VolumeX } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile.config';
import { RouteView, ThemeMode } from '../../types/portfolio';

interface EditorialHeaderProps {
  route: RouteView;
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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 md:px-8">
        {/* Left Monogram + Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home', undefined, 'Home')}
          className="glass-editorial flex items-center gap-2.5 rounded-full px-3 py-1.5 transition hover:border-[var(--accent)] cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ink)] font-display text-xs font-bold text-[var(--bg)]">
            {PROFILE_CONFIG.monogram}
          </span>
          <span className="font-display text-sm font-semibold text-[var(--ink)] hidden sm:inline">
            {PROFILE_CONFIG.brandWordmark}
          </span>
        </button>

        {/* Center Nav Pill */}
        <nav className="glass-editorial flex items-center gap-1 rounded-full p-1">
          {NAV_LINKS.map((item) => {
            const active =
              route === item.id || (route === 'case-study' && item.id === 'work');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id, undefined, item.label)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.14em] transition cursor-pointer ${
                  active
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            className="glass-editorial hidden xl:inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono-tech text-[11px] text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            title="Open Command Palette (Ctrl/Cmd + K)"
          >
            <span>{istTime}</span>
            <span className="text-[var(--surface-border)]">·</span>
            <Search className="h-3 w-3 text-[var(--accent)]" />
            <span>⌘K</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="glass-editorial rounded-full p-2 text-[var(--ink-soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            title={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-[var(--accent)]" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            data-cursor={theme === 'dark' ? 'DAY' : 'NIGHT'}
            onClick={onToggleTheme}
            className="glass-editorial rounded-full p-2 text-[var(--ink-soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light paper theme' : 'Switch to dark obsidian theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--accent)]" /> : <Moon className="h-4 w-4 text-[var(--accent)]" />}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact', undefined, 'Contact')}
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[#faf6ee] transition hover:opacity-90 cursor-pointer"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#faf6ee]" />
            Let&apos;s talk
          </button>
        </div>
      </div>
    </header>
  );
};
