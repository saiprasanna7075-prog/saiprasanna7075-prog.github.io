import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Moon, Search, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { EnrichedProject, RouteView, ThemeMode } from '../../types/portfolio';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: EnrichedProject[];
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  projects,
  onNavigate,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const items = useMemo(() => {
    const base = [
      { id: 'home', group: 'Pages', label: 'Room — Interactive 3D Workspace', action: () => onNavigate('home', undefined, 'Room') },
      { id: 'work', group: 'Pages', label: 'Work — Selected Projects (08)', action: () => onNavigate('work', undefined, 'Work') },
      { id: 'about', group: 'Pages', label: 'About — Bio, Toolkit & Shipping Log', action: () => onNavigate('about', undefined, 'About') },
      { id: 'notes', group: 'Pages', label: 'Notes — Engineering Write-ups', action: () => onNavigate('notes', undefined, 'Notes') },
      { id: 'contact', group: 'Pages', label: 'Contact — Get in touch', action: () => onNavigate('contact', undefined, 'Contact') },
      { id: 'resume', group: 'Pages', label: 'Resume — Printable Sheet', action: () => onNavigate('resume', undefined, 'Resume') },
      {
        id: 'theme',
        group: 'Preferences',
        label: `Switch to ${theme === 'dark' ? 'Light Paper' : 'Dark Obsidian'} Theme`,
        action: () => onToggleTheme()
      },
      {
        id: 'sound',
        group: 'Preferences',
        label: soundEnabled ? 'Mute Ambient Sound' : 'Enable Ambient Sound',
        action: () => onToggleSound()
      },
      ...projects.map((p) => ({
        id: p.id,
        group: 'Approved Projects',
        label: `${String(p.index).padStart(2, '0')} · ${p.title} (${p.roomObject})`,
        action: () => onNavigate('case-study', p.id, p.shortTitle)
      }))
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q));
  }, [query, projects, theme, soundEnabled, onNavigate, onToggleTheme, onToggleSound]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center bg-black/65 px-4 pt-24 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-editorial w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--accent)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page, project, or setting..."
            className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-soft)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scroll max-h-80 overflow-y-auto p-2">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                item.action();
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition hover:bg-[var(--surface)] cursor-pointer"
            >
              <div>
                <div className="font-mono-tech text-[10px] tracking-widest text-[var(--accent)] uppercase">
                  {item.group}
                </div>
                <div className="text-sm font-medium text-[var(--ink)]">{item.label}</div>
              </div>
              {item.id === 'theme' ? (
                theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--accent)]" /> : <Moon className="h-4 w-4 text-[var(--accent)]" />
              ) : item.id === 'sound' ? (
                soundEnabled ? <Volume2 className="h-4 w-4 text-[var(--accent)]" /> : <VolumeX className="h-4 w-4 text-[var(--ink-soft)]" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-soft)]" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
