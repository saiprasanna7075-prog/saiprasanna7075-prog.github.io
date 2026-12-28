import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile.config';
import { RouteView, ThemeMode } from '../../types/portfolio';

interface EditorialHeaderProps {
  route: RouteView;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  theme: ThemeMode;
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenCommand: () => void;
  hidden?: boolean;
}

const NAV_TABS: Array<{ id: RouteView; index: string; label: string }> = [
  { id: 'home', index: '01', label: 'Room' },
  { id: 'work', index: '02', label: 'Work' },
  { id: 'about', index: '03', label: 'About' },
  { id: 'notes', index: '04', label: 'Notes' },
  { id: 'contact', index: '05', label: 'Contact' }
];

export const EditorialHeader: React.FC<EditorialHeaderProps> = ({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onOpenCommand,
  hidden = false
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const activeTabId: RouteView =
    route === 'case-study' ? 'work' : route === 'resume' ? 'about' : route;

  const handleNav = (id: RouteView, label: string) => {
    setMenuOpen(false);
    onNavigate(id, undefined, label);
  };

  return (
    <>
      <header
        className={`no-print fixed top-0 left-0 right-0 z-50 grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-4 transition-transform duration-300 md:px-10 ${
          hidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        {/* Left Brand Pill */}
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => handleNav('home', 'Room')}
            className="glass group inline-flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium text-[var(--ink)] transition hover:scale-[1.01] cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] font-display text-sm italic font-semibold text-[var(--paper)]">
              sp
              <span className="text-[var(--accent)] transition-transform duration-300 group-hover:scale-125">
                .
              </span>
            </span>
            <span className="hidden sm:inline tracking-[-0.01em]">{PROFILE_CONFIG.brandWordmark}</span>
          </button>
        </div>

        {/* Center Floating Tabs Pill (>= 1088px) */}
        <nav
          aria-label="Primary navigation"
          className="glass hidden min-[1088px]:flex items-center gap-1 rounded-full p-1"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTabId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNav(tab.id, tab.label)}
                className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                  active ? 'text-[var(--ink)]' : 'text-[var(--soft)] hover:text-[var(--ink)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill-drop"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full border border-[var(--line)] bg-[var(--raise)]/90 shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            className="glass hidden min-[1088px]:inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono-tech text-[11px] text-[var(--soft)] transition hover:text-[var(--ink)] cursor-pointer"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            Ctrl K
          </button>

          {/* 4-Bar Audio Equalizer Button */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute ambient audio' : 'Play ambient audio'}
            title={soundEnabled ? 'Mute ambient audio' : 'Play ambient audio'}
            className="glass flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink)] transition hover:text-[var(--accent)] cursor-pointer"
          >
            <span className="flex h-3.5 items-end gap-[2.5px]">
              {[0.55, 1, 0.7, 0.45].map((h, idx) => (
                <span
                  key={idx}
                  style={{
                    height: soundEnabled ? '12px' : `${Math.round(h * 11)}px`,
                    animation: soundEnabled
                      ? `eq-bar 0.85s ease-in-out ${idx * 0.14}s infinite`
                      : 'none'
                  }}
                  className="w-[2px] origin-bottom rounded-full bg-current transition-all"
                />
              ))}
            </span>
          </button>

          {/* Theme Sun / Moon Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light warm paper' : 'Switch to dark room'}
            title={theme === 'dark' ? 'Switch to light warm paper' : 'Switch to dark room'}
            className="glass flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink)] transition hover:text-[var(--accent)] cursor-pointer"
          >
            {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Desktop Say hello pill */}
          <button
            type="button"
            onClick={() => handleNav('contact', 'Contact')}
            className="hidden min-[1088px]:inline-flex items-center rounded-full bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-[var(--on-accent)] shadow-sm transition hover:opacity-90 cursor-pointer"
          >
            Say hello
          </button>

          {/* Compact / Mobile 2-line Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open navigation menu"
            className="glass flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full text-[var(--ink)] min-[1088px]:hidden cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <>
                <span className="h-[1.5px] w-4 rounded-full bg-current" />
                <span className="h-[1.5px] w-4 rounded-full bg-current" />
              </>
            )}
          </button>
        </div>
      </header>

      {/* Fullscreen Animated Clip Drawer Menu for < 1088px */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[55] flex flex-col justify-between bg-[var(--paper)]/96 px-6 py-24 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="glass absolute right-5 top-4 flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <nav className="my-auto flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {NAV_TABS.map((tab, idx) => (
                <motion.button
                  key={tab.id}
                  type="button"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleNav(tab.id, tab.label)}
                  className="flex items-baseline justify-between py-4 text-left cursor-pointer group"
                >
                  <span className="font-display text-4xl text-[var(--ink)] transition group-hover:italic group-hover:text-[var(--accent)]">
                    {tab.label}
                  </span>
                  <span className="font-mono-tech text-xs text-[var(--accent)]">{tab.index}</span>
                </motion.button>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-xs text-[var(--soft)]">
              <span>{PROFILE_CONFIG.fullName}</span>
              <button
                type="button"
                onClick={() => handleNav('resume', 'Resume')}
                className="text-[var(--accent)] hover:underline cursor-pointer"
              >
                Resume →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
