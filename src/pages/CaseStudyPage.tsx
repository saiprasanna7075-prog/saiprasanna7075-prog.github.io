import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { EnrichedProject, RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

interface CaseStudyPageProps {
  project: EnrichedProject;
  projects: EnrichedProject[];
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({
  project,
  projects,
  onNavigate
}) => {
  const currentIdx = projects.findIndex((p) => p.id === project.id);
  const nextProject = projects[(currentIdx + 1) % projects.length];

  return (
    <div className="min-h-screen bg-[var(--paper)] pt-28 text-[var(--ink)]">
      <article className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        {/* Back Link */}
        <button
          type="button"
          onClick={() => onNavigate('work', undefined, 'Work')}
          className="inline-flex items-center gap-2 font-mono-tech text-xs text-[var(--soft)] hover:text-[var(--accent)] transition cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All work
        </button>

        {/* .project-top 2-column intro + square cover */}
        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              {String(project.index).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} ·{' '}
              {project.roomObject}
            </div>

            <h1 className="mt-3 font-display text-5xl font-normal leading-[0.95] tracking-[-0.03em] sm:text-6xl md:text-7xl">
              {project.title}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[var(--soft)] sm:text-lg">
              {project.description}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn"
              >
                <span>Code</span>
                <span className="disc">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>

              {project.resolvedLiveUrl && (
                <a
                  href={project.resolvedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn quiet glass"
                >
                  <span>Live site</span>
                  <span className="disc">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </a>
              )}
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--panel)] p-2 shadow-xl">
              <img
                src={project.previewImage}
                alt={project.title}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>

        {/* .facts hairline metadata strip */}
        <dl className="mt-12 grid grid-cols-1 gap-6 border-y border-[var(--line)] py-6 sm:grid-cols-3">
          <div>
            <dt className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[var(--soft)] uppercase">
              Domain
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--ink)]">{project.domain}</dd>
          </div>
          <div>
            <dt className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[var(--soft)] uppercase">
              Status
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--accent)]">{project.statusLabel}</dd>
          </div>
          <div>
            <dt className="font-mono-tech text-[10.5px] tracking-[0.16em] text-[var(--soft)] uppercase">
              Repository
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--ink)]">
              saiprasanna7075-prog/{project.repoSlug}
            </dd>
          </div>
        </dl>

        {/* .numbers 4-Column KPI Row */}
        <dl className="grid grid-cols-2 gap-6 border-b border-[var(--line)] py-8 md:grid-cols-4">
          {project.kpis.map((kpi) => (
            <div key={kpi.label}>
              <dt className="font-display text-3xl italic text-[var(--accent)] sm:text-4xl">
                {kpi.value}
              </dt>
              <dd className="mt-1 text-xs text-[var(--soft)]">{kpi.label}</dd>
            </div>
          ))}
        </dl>

        {/* .split Objectives & Built Architecture */}
        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              Objectives
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--soft)]">
              {project.objectives.map((obj) => (
                <li key={obj} className="border-l border-[var(--line)] pl-3">
                  {obj}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-8">
            <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              What Was Built
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.builtItems.map((item, idx) => (
                <div
                  key={item}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5"
                >
                  <div className="font-mono-tech text-[11px] text-[var(--accent)]">
                    0{idx + 1}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/90">{item}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3.5 py-1.5 font-mono-tech text-xs text-[var(--ink)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <p className="mt-6 text-xs italic text-[var(--soft)]">{project.resultsNote}</p>
          </div>
        </div>

        {/* Next Project Card */}
        {nextProject && (
          <button
            type="button"
            onClick={() => onNavigate('case-study', nextProject.id, nextProject.shortTitle)}
            className="glass group mt-16 flex w-full items-center justify-between rounded-[1.9rem] p-8 text-left transition hover:border-[var(--accent)] cursor-pointer"
          >
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
                NEXT IN THE ROOM
              </div>
              <div className="mt-2 font-display text-3xl text-[var(--ink)] group-hover:italic sm:text-4xl">
                {nextProject.title}
              </div>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--paper)] transition group-hover:bg-[var(--accent)] group-hover:text-[var(--on-accent)]">
              <ArrowRight className="h-5 w-5" />
            </span>
          </button>
        )}
      </article>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
