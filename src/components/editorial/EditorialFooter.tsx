import React, { useEffect, useState } from 'react';
import { PROFILE_CONFIG } from '../../config/profile.config';
import { RouteView } from '../../types/portfolio';

interface EditorialFooterProps {
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const EditorialFooter: React.FC<EditorialFooterProps> = ({ onNavigate }) => {
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () => {
      try {
        const str = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
        setClock(`${str} IST`);
      } catch {
        setClock('IST');
      }
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="no-print relative z-20 border-t border-[var(--line)] bg-[var(--paper)] px-6 py-16 md:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--soft)] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          NEXT PROJECT, MAYBE YOURS
        </div>

        <button
          type="button"
          onClick={() => onNavigate('contact', undefined, 'Contact')}
          className="mt-4 block text-left font-display text-[clamp(2.5rem,7.2vw,6.2rem)] leading-[0.98] tracking-[-0.035em] text-[var(--ink)] transition hover:opacity-90 cursor-pointer"
        >
          The door <em>is open.</em>
        </button>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-[var(--line)] pt-6 text-sm text-[var(--soft)]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={`mailto:${PROFILE_CONFIG.contact.email}`}
              className="text-[var(--ink)] hover:text-[var(--accent)] transition"
            >
              {PROFILE_CONFIG.contact.email}
            </a>
            <a
              href={PROFILE_CONFIG.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent)] transition"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => onNavigate('resume', undefined, 'Resume')}
              className="hover:text-[var(--accent)] transition cursor-pointer"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notes', undefined, 'Notes')}
              className="hover:text-[var(--accent)] transition cursor-pointer"
            >
              Notes
            </button>
          </div>

          <div className="font-mono-tech text-xs text-[var(--soft)]">
            {PROFILE_CONFIG.institution} · {clock}
          </div>
        </div>
      </div>
    </footer>
  );
};
