import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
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
    <div className="min-h-screen bg-[var(--bg)] pt-28 text-[var(--ink)]">
      <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-8 md:flex-row md:items-end"
        >
          <h1 className="font-display text-6xl sm:text-7xl md:text-9xl font-semibold leading-[0.86] tracking-[-0.045em]">
            Selected
            <br />
            <span className="italic text-[var(--accent)]">work</span>
          </h1>

          <div className="max-w-sm">
            <div className="font-mono-tech text-xs tracking-[0.18em] text-[var(--accent)]">
              ({String(projects.length).padStart(2, '0')}) VERIFIED PROJECTS
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              Every project below maps directly to an approved public repository on my GitHub,
              spanning precision agronomy, explainable ML, computer vision, and full-stack systems.
            </p>
          </div>
        </motion.div>

        {/* Category Filter Tabs */}
        <div role="tablist" className="mt-12 flex flex-wrap gap-2 border-b border-hairline pb-6">
          {FILTERS.map((cat) => {
            const active = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(cat)}
                className={`relative inline-flex items-baseline gap-1.5 rounded-full px-4 py-2 font-mono-tech text-xs transition cursor-pointer ${
                  active
                    ? 'font-semibold text-[var(--bg)]'
                    : 'border border-hairline bg-[var(--surface)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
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
                <sup className="relative z-10 text-[10px] opacity-75">{counts.get(cat) ?? 0}</sup>
              </button>
            );
          })}
        </div>

        {/* Full-Width Hairline Rows with Staggered Reveal */}
        <div className="divide-y divide-[var(--surface-border)]">
          {filtered.map((proj, idx) => (
            <motion.button
              key={proj.id}
              type="button"
              data-cursor="VIEW"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.25) }}
              onClick={() => onNavigate('case-study', proj.id, proj.shortTitle)}
              className="group flex w-full flex-col gap-5 py-7 text-left transition md:flex-row md:items-center md:justify-between cursor-pointer"
            >
              <div className="flex items-center gap-5">
                <span className="font-mono-tech text-xs tracking-widest text-[var(--accent)]">
                  {String(proj.index).padStart(2, '0')}
                </span>
                <div className="hidden sm:block h-16 w-28 shrink-0 overflow-hidden rounded-xl border border-hairline bg-[var(--surface)]">
                  <img
                    src={proj.previewImage}
                    alt={proj.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <span
                  className="font-display text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[var(--ink)] transition-all duration-500 group-hover:translate-x-3 group-hover:italic"
                  style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
                >
                  {proj.title}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pl-10 md:pl-0">
                <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--ink-soft)] uppercase">
                  {proj.domain}
                </span>
                <span className="rounded-full border border-hairline px-3 py-1 font-mono-tech text-[10.5px] tracking-wider text-[var(--accent)]">
                  {proj.statusLabel}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
