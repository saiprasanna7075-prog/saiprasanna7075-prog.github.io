import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, RouteView } from '../types/portfolio';

interface ResumePageProps {
  projects: EnrichedProject[];
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const ResumePage: React.FC<ResumePageProps> = ({ projects, onNavigate }) => {
  return (
    <div className="min-h-screen bg-[var(--paper)] px-5 pb-20 pt-28 text-[var(--ink)]">
      <div className="mx-auto max-w-4xl">
        {/* Top Action Bar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('about', undefined, 'About')}
            className="inline-flex items-center gap-2 font-mono-tech text-xs text-[var(--soft)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to About
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="pill-btn"
          >
            <span>Print or save as PDF</span>
            <span className="disc">
              <Printer className="h-4 w-4" />
            </span>
          </button>
        </div>

        {/* Printable Resume Sheet */}
        <article className="rounded-3xl border border-[var(--line)] bg-[var(--raise)] p-8 shadow-xl sm:p-12">
          <header className="border-b border-[var(--line)] pb-6">
            <h1 className="font-display text-4xl font-normal tracking-[-0.025em] sm:text-5xl">
              {PROFILE_CONFIG.fullName}
            </h1>
            <p className="mt-2 text-sm text-[var(--soft)]">
              {PROFILE_CONFIG.degree} · {PROFILE_CONFIG.institution}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono-tech text-xs text-[var(--accent)]">
              <span>{PROFILE_CONFIG.contact.email}</span>
              <span>github.com/{PROFILE_CONFIG.githubUsername}</span>
              <span>saiprasanna7075-prog.github.io</span>
            </div>
          </header>

          {/* Education */}
          <section className="mt-7">
            <h2 className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              Education
            </h2>
            <div className="mt-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <div className="font-semibold text-[var(--ink)]">{PROFILE_CONFIG.institution}</div>
              <div className="text-xs text-[var(--soft)]">{PROFILE_CONFIG.location}</div>
            </div>
            <div className="text-sm text-[var(--soft)]">{PROFILE_CONFIG.degree}</div>
          </section>

          {/* Technical Toolkit */}
          <section className="mt-7 border-t border-[var(--line)] pt-6">
            <h2 className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              Technical Skills
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PROFILE_CONFIG.toolkit.map((col) => (
                <div key={col.title}>
                  <div className="text-xs font-semibold text-[var(--ink)]">{col.title}</div>
                  <ul className="mt-1.5 space-y-1 text-xs text-[var(--soft)]">
                    {col.items.map((it) => (
                      <li key={it.name}>{it.name}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Verified Projects */}
          <section className="mt-7 border-t border-[var(--line)] pt-6">
            <h2 className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              Selected Open-Source Projects ({projects.length})
            </h2>
            <div className="mt-4 space-y-4">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--ink)]">{proj.title}</span>
                    <span className="font-mono-tech text-[11px] text-[var(--accent)]">
                      {proj.technologies.slice(0, 4).join(' · ')}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--soft)]">
                    {proj.roomSummary}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
