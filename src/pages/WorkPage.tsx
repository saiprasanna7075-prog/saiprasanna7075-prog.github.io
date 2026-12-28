import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, ProjectCategory, RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

interface WorkPageProps {
  projects: EnrichedProject[];
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

type FilterOption = 'All' | ProjectCategory;

const FILTERS: FilterOption[] = [
  'All',
  'AI & ML',
  '3D & Digital Twin',
  'Computer Vision',
  'Full-Stack'
];

export const WorkPage: React.FC<WorkPageProps> = ({ projects, onNavigate }) => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [peekProject, setPeekProject] = useState<EnrichedProject | null>(null);
  const [peekPos, setPeekPos] = useState({ x: 0, y: 0 });

  const counts = useMemo(() => {
    const map = new Map<FilterOption, number>();
    map.set('All', projects.length);
    FILTERS.slice(1).forEach((cat) => {
      map.set(
        cat,
        projects.filter((p) => p.categories.includes(cat as ProjectCategory)).length
      );
    });
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    if (activeFilter === 'All') return projects;
    return projects.filter((p) => p.categories.includes(activeFilter));
  }, [projects, activeFilter]);

  return (
    <div className="min-h-screen bg-[var(--paper)] pt-28 text-[var(--ink)]">
      {/* Desktop Floating .peek Preview Card on Hover */}
      {peekProject && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${peekPos.x + 22}px, ${peekPos.y - 110}px, 0)`
          }}
          className="glass pointer-events-none fixed left-0 top-0 z-40 hidden w-64 overflow-hidden rounded-2xl p-2 shadow-2xl lg:block"
        >
          <img
            src={peekProject.previewImage}
            alt=""
            className="aspect-[16/10] w-full rounded-xl object-cover"
          />
          <div className="flex items-center justify-between px-2 pt-2 pb-1 font-mono-tech text-[10px] text-[var(--accent)]">
            <span>{peekProject.roomObject}</span>
            <span>{peekProject.statusLabel}</span>
          </div>
        </div>
      )}

      <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        {/* Eyebrow + Large Editorial Heading */}
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--soft)] uppercase">
          <span className="animate-dot-pulse h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          WORK
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-4 flex flex-col justify-between gap-8 md:flex-row md:items-end"
        >
          <h1 className="font-display text-5xl font-normal leading-[0.95] tracking-[-0.035em] sm:text-7xl md:text-8xl">
            Eight objects,
            <br />
            <em>eight projects</em>
          </h1>

          <div className="max-w-sm">
            <div className="font-mono-tech text-xs tracking-[0.16em] text-[var(--accent)]">
              ({String(projects.length).padStart(2, '0')}) VERIFIED REPOSITORIES
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--soft)]">
              Every object in the studio room maps 1-to-1 to a public repository under{' '}
              <span className="text-[var(--ink)]">{PROFILE_CONFIG.githubUsername}</span>.
            </p>
          </div>
        </motion.div>

        {/* Category Filter Tabs */}
        <div role="tablist" className="mt-12 flex flex-wrap gap-2 border-b border-[var(--line)] pb-6">
          {FILTERS.map((cat) => {
            const active = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(cat)}
                className={`relative inline-flex items-baseline gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'text-[var(--paper)]'
                    : 'glass text-[var(--soft)] hover:text-[var(--ink)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="work-tab-pill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[var(--ink)]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
                <sup className="relative z-10 font-mono-tech text-[10px] opacity-75">
                  {counts.get(cat) ?? 0}
                </sup>
              </button>
            );
          })}
        </div>

        {/* Hairline 4-Column Project Table Rows */}
        <div
          className="divide-y divide-[var(--line)]"
          onMouseLeave={() => setPeekProject(null)}
        >
          {filtered.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onMouseEnter={() => setPeekProject(proj)}
              onMouseMove={(e) => setPeekPos({ x: e.clientX, y: e.clientY })}
              onClick={() => onNavigate('case-study', proj.id, proj.shortTitle)}
              className="group grid w-full grid-cols-1 gap-2 py-7 text-left transition md:grid-cols-[3.2rem_minmax(0,1.25fr)_minmax(0,1fr)_auto] md:items-baseline md:gap-8 cursor-pointer"
            >
              <span className="font-mono-tech text-xs text-[var(--accent)]">
                {String(proj.index).padStart(2, '0')}
              </span>

              <span className="font-display text-3xl font-normal tracking-[-0.02em] text-[var(--ink)] transition-transform duration-300 group-hover:translate-x-2 group-hover:italic sm:text-4xl">
                {proj.title}
              </span>

              <span className="text-sm text-[var(--soft)]">{proj.roomSummary}</span>

              <span className="hidden font-mono-tech text-xs text-[var(--soft)] md:inline-block whitespace-nowrap">
                {proj.statusLabel}
              </span>
            </button>
          ))}
        </div>

        {/* In The Drawers Capability Breakdown */}
        <div className="mt-20 border-t border-[var(--line)] pt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-3xl font-normal tracking-[-0.02em] sm:text-4xl">
              In the <em>drawers</em>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('about', undefined, 'About')}
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)] hover:underline cursor-pointer"
            >
              Full toolkit &amp; GitHub log <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROFILE_CONFIG.toolkit.map((col) => (
              <div
                key={col.title}
                className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6"
              >
                <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
                  {col.title}
                </div>
                <ul className="mt-4 divide-y divide-[var(--line)]">
                  {col.items.map((item) => (
                    <li key={item.name} className="py-2.5 text-xs">
                      <div className="font-semibold text-[var(--ink)]">{item.name}</div>
                      <div className="mt-0.5 text-[var(--soft)]">{item.detail}</div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
