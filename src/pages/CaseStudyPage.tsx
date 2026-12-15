import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, GitFork, Star } from 'lucide-react';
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
    <div className="min-h-screen bg-[var(--bg)] pt-28 text-[var(--ink)]">
      <article className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        {/* Back Link */}
        <button
          type="button"
          onClick={() => onNavigate('work', undefined, 'Work')}
          className="inline-flex items-center gap-2 font-mono-tech text-xs text-[var(--ink-soft)] hover:text-[var(--accent)] transition cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All work
        </button>

        {/* Eyebrow & Giant Title */}
        <div className="mt-8 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase">
          {String(project.index).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} ·{' '}
          {project.domain}
        </div>

        <h1 className="mt-3 font-display text-5xl sm:text-6xl md:text-8xl font-semibold leading-[0.94] tracking-[-0.03em]">
          {project.title}
        </h1>

        {/* Lead Summary + Right Metadata Stack */}
        <div className="mt-10 grid grid-cols-1 gap-10 border-t border-hairline pt-8 md:grid-cols-12">
          <p className="md:col-span-8 font-display text-xl sm:text-2xl leading-snug text-[var(--ink)]/90">
            {project.description}
          </p>

          <div className="md:col-span-4 space-y-4 text-xs">
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--ink-soft)]">
                STATUS
              </div>
              <div className="mt-0.5 font-mono-tech font-semibold text-[var(--accent)]">
                {project.statusLabel}
              </div>
            </div>

            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--ink-soft)]">
                IN THE ROOM
              </div>
              <div className="mt-0.5 font-mono-tech text-[var(--ink)]">
                {project.roomObject.toUpperCase()}
              </div>
            </div>

            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--ink-soft)]">
                GITHUB REPO
              </div>
              <div className="mt-0.5 flex items-center gap-3 font-mono-tech text-[var(--ink)]">
                <span>{project.githubRepo?.language || 'Verified'}</span>
                {project.githubRepo && (
                  <>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-[var(--accent)]" />
                      {project.githubRepo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3 w-3" />
                      {project.githubRepo.forks_count}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="pt-1 flex flex-col gap-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[var(--accent)] hover:underline"
              >
                VIEW GITHUB REPOSITORY <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {project.resolvedLiveUrl && (
                <a
                  href={project.resolvedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                >
                  VISIT LIVE SITE <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Verified KPI Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 rounded-2xl border border-hairline bg-[var(--surface)] p-6 sm:grid-cols-4">
          {project.kpis.map((kpi) => (
            <div key={kpi.label}>
              <div className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                {kpi.value}
              </div>
              <div className="mt-1 font-mono-tech text-[10.5px] uppercase tracking-wider text-[var(--ink-soft)]">
                {kpi.label}
              </div>
            </div>
          ))}
        </div>

        {/* Gallery Visual Preview */}
        <section className="mt-16">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase mb-4">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            Visual Preview
          </div>
          <div className="overflow-hidden rounded-3xl border border-hairline bg-[var(--surface)]">
            <img
              src={project.previewImage}
              alt={`${project.title} 3D visual`}
              className="w-full max-h-[520px] object-cover"
            />
          </div>
        </section>

        {/* Overview & Objectives */}
        <section className="mt-16 grid grid-cols-1 gap-10 border-t border-hairline pt-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              Objectives
            </div>
          </div>
          <ul className="md:col-span-8 space-y-3 text-sm leading-relaxed text-[var(--ink)]/85 list-disc pl-5">
            {project.objectives.map((obj, i) => (
              <li key={i}>{obj}</li>
            ))}
          </ul>
        </section>

        {/* Numbered What I Built */}
        <section className="mt-14 border-t border-hairline pt-10">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase mb-6">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            What I built
          </div>

          <div className="divide-y divide-[var(--surface-border)]">
            {project.builtItems.map((item, i) => (
              <div key={i} className="flex items-baseline gap-6 py-4">
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="text-sm md:text-base text-[var(--ink)]/90">{item}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Results & Tech Stack */}
        <section className="mt-14 grid grid-cols-1 gap-8 border-t border-hairline pt-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              Stack &amp; Verification
            </div>
          </div>

          <div className="md:col-span-8 space-y-5">
            <p className="text-sm leading-relaxed text-[var(--ink-soft)]">{project.resultsNote}</p>

            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-hairline bg-[var(--surface)] px-3.5 py-1.5 font-mono-tech text-xs text-[var(--ink)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--bg)]"
              >
                View GitHub Repository <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {project.resolvedLiveUrl && (
                <a
                  href={project.resolvedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--accent)]"
                >
                  Visit Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Next Project */}
        <div className="mt-20 border-t border-hairline pt-10 flex items-center justify-between">
          <div className="font-mono-tech text-[11px] tracking-widest text-[var(--ink-soft)] uppercase">
            Next project
          </div>
          <button
            type="button"
            data-cursor="VIEW"
            onClick={() => onNavigate('case-study', nextProject.id, nextProject.shortTitle)}
            className="inline-flex items-center gap-3 font-display text-2xl sm:text-4xl font-semibold text-[var(--ink)] hover:italic hover:text-[var(--accent)] transition cursor-pointer"
          >
            {nextProject.title}
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
      </article>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
