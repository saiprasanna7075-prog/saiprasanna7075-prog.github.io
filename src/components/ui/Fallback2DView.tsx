import React, { useMemo, useState } from 'react';
import { ExternalLink, GraduationCap, Orbit, Search, Sparkles, X } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { PROFILE_CONFIG, SKILLS_GALAXY } from '../../config/profile.config';
import { EnrichedProject, GitHubRepo } from '../../types/portfolio';

interface Fallback2DViewProps {
  projects: EnrichedProject[];
  repos: GitHubRepo[];
  repoSource: 'live' | 'cache' | 'fallback';
  onSwitchTo3D: () => void;
  webglSupported: boolean;
}

export const Fallback2DView: React.FC<Fallback2DViewProps> = ({
  projects,
  repos,
  repoSource,
  onSwitchTo3D,
  webglSupported
}) => {
  const [activeProj, setActiveProj] = useState<EnrichedProject | null>(null);
  const [query, setQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
    );
  }, [projects, query]);

  return (
    <div className="custom-scroll h-full w-full overflow-y-auto bg-[#050508] text-[#F5F5F7] px-4 pt-20 pb-16 md:px-10">
      <div className="mx-auto max-w-6xl space-y-14">
        {/* Hero */}
        <section className="glass-panel rounded-3xl p-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[#D4AF37]">
            <Sparkles className="h-3.5 w-3.5" />
            {PROFILE_CONFIG.brandName} · 2D ACCESSIBLE VIEW
          </div>
          <h1 className="mt-4 font-cinzel text-3xl md:text-5xl font-bold tracking-[0.12em] text-[#F5F5F7]">
            {PROFILE_CONFIG.fullName}
          </h1>
          <p className="mt-2 font-mono-tech text-xs tracking-widest text-[#00E5FF]">
            {PROFILE_CONFIG.identity}
          </p>
          <p className="mt-3 font-display text-lg text-[#F5F5F7]/85">
            {PROFILE_CONFIG.tagline}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {webglSupported && (
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="rounded-full bg-[#00E5FF] px-6 py-2.5 font-display text-xs font-bold text-[#050508] cursor-pointer hover:opacity-90"
              >
                Launch Full 3D WebGL Museum
              </button>
            )}
            <a
              href={PROFILE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-display text-xs font-semibold hover:border-[#D4AF37]"
            >
              <GitHubIcon className="h-4 w-4" /> GitHub Profile
            </a>
          </div>
        </section>

        {/* 6 Approved Exhibition Projects */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-cinzel text-2xl font-bold tracking-wider text-[#F5F5F7]">
              Digital Museum — {projects.length} Approved Projects
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#00E5FF]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter approved projects..."
                className="w-full rounded-full border border-white/15 bg-white/5 py-1.5 pl-8 pr-3 font-mono-tech text-xs text-[#F5F5F7] placeholder:text-[#F5F5F7]/40 focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setActiveProj(proj)}
                className="glass-panel rounded-2xl p-5 text-left transition hover:border-[#00E5FF]/60 cursor-pointer"
              >
                <div className="font-mono-tech text-[10.5px] tracking-widest text-[#00E5FF]">
                  PROJECT {String(proj.index).padStart(2, '0')} · {proj.category}
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-[#F5F5F7]">
                  {proj.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#F5F5F7]/75">
                  {proj.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {proj.technologies.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-white/5 px-2 py-0.5 font-mono-tech text-[10px] text-[#D4AF37]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* About & Skills */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="glass-gold rounded-2xl p-6">
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[#D4AF37]">
              <GraduationCap className="h-4 w-4" />
              ABOUT SAI
            </div>
            <h3 className="mt-2 font-display text-xl font-bold">
              {PROFILE_CONFIG.education.degree}
            </h3>
            <p className="text-sm text-[#00E5FF]">{PROFILE_CONFIG.education.institution}</p>
            <p className="mt-3 text-xs leading-relaxed text-[#F5F5F7]/80">
              {PROFILE_CONFIG.education.focus}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[#00E5FF]">
              <Orbit className="h-4 w-4" />
              SKILLS GALAXY
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {SKILLS_GALAXY.map((s) => (
                <span
                  key={s.id}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-tech text-xs text-[#F5F5F7]"
                >
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* GitHub Repos */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-cinzel text-xl font-bold text-[#F5F5F7]">
              Live GitHub Repositories ({repos.length})
            </h2>
            <span className="font-mono-tech text-[11px] uppercase text-[#D4AF37]">
              Source: {repoSource}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel rounded-xl p-4 transition hover:border-[#00E5FF]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#00E5FF]">{repo.name}</span>
                  <span className="font-mono-tech text-[11px] text-[#D4AF37]">
                    {repo.language || 'Code'} · ★ {repo.stargazers_count}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#F5F5F7]/75">{repo.description}</p>
              </a>
            ))}
          </div>
        </section>

        <footer className="pb-8 text-center font-cinzel text-sm tracking-[0.25em] text-[#D4AF37]">
          {PROFILE_CONFIG.contact.closingMessage}
        </footer>
      </div>

      {/* 2D Project Detail Modal */}
      {activeProj && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveProj(null)}
        >
          <div
            className="glass-panel max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono-tech text-xs text-[#00E5FF]">
                  PROJECT {String(activeProj.index).padStart(2, '0')}
                </div>
                <h3 className="font-display text-xl font-bold">{activeProj.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProj(null)}
                className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#F5F5F7]/85">{activeProj.description}</p>
            <p className="mt-3 rounded-lg bg-white/5 p-3 text-xs text-[#F5F5F7]/75">
              {activeProj.resultsNote}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {activeProj.githubUrl && (
                <a
                  href={activeProj.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 px-4 py-2 text-xs font-semibold text-[#00E5FF]"
                >
                  <GitHubIcon className="h-4 w-4" /> View GitHub Repository
                </a>
              )}
              {activeProj.resolvedLiveUrl && (
                <a
                  href={activeProj.resolvedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-4 py-2 text-xs font-semibold text-[#D4AF37]"
                >
                  <ExternalLink className="h-4 w-4" /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
