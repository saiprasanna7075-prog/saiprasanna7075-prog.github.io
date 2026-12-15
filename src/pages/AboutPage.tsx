import React from 'react';
import { ArrowUpRight, GitFork, RefreshCw, Star } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { APPROVED_REPO_SLUGS } from '../config/projects.config';
import { GitHubRepo, RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

interface AboutPageProps {
  repos: GitHubRepo[];
  repoSource: 'live' | 'cache' | 'fallback';
  loadingRepos: boolean;
  onRefreshRepos: () => void;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

const APPROVED_SET = new Set<string>(APPROVED_REPO_SLUGS);

export const AboutPage: React.FC<AboutPageProps> = ({
  repos,
  repoSource,
  loadingRepos,
  onRefreshRepos,
  onNavigate
}) => {
  // Deterministic decorative warm-amber activity grid representing shipping cadence
  const heatmapCells = Array.from({ length: 24 * 7 }, (_, i) => {
    const v = (Math.sin(i * 1.73) + Math.cos(i * 0.61) + 2) / 4;
    return v;
  });

  const displayRepos = [...repos]
    .sort(
      (a, b) =>
        Number(APPROVED_SET.has(b.name.toLowerCase())) -
        Number(APPROVED_SET.has(a.name.toLowerCase()))
    )
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-28 text-[var(--ink)]">
      {/* 1. Hero & Editorial Bio */}
      <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
          ABOUT · {PROFILE_CONFIG.fullName}
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-4xl sm:text-6xl md:text-7xl font-semibold leading-[0.98] tracking-[-0.03em]">
          {PROFILE_CONFIG.aboutHeadlineLead}{' '}
          <span className="italic text-[var(--accent)]">{PROFILE_CONFIG.aboutHeadlineAccent}</span>{' '}
          {PROFILE_CONFIG.aboutHeadlineTail}
        </h1>

        <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-12 items-start">
          {/* Left Portrait & Rotating Circular Stamp */}
          <div className="md:col-span-5 flex flex-col items-center md:items-start">
            <div className="relative w-full max-w-xs overflow-hidden rounded-3xl border border-hairline bg-[var(--surface)] aspect-[4/5] flex flex-col items-center justify-center p-6 text-center">
              <div className="font-display text-7xl font-bold text-[var(--ink)] tracking-tight">
                {PROFILE_CONFIG.monogram}
              </div>
              <div className="mt-4 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
                AI · 3D · DATA SCIENCE
              </div>
              <p className="mt-2 text-xs text-[var(--ink-soft)]">
                {PROFILE_CONFIG.institution}
              </p>
            </div>

            {/* Rotating Gold Circular Stamp */}
            <div className="-mt-10 ml-auto mr-6 md:mr-10 flex h-24 w-24 items-center justify-center rounded-full border border-[var(--accent)]/60 bg-[var(--bg)] shadow-lg">
              <svg viewBox="0 0 100 100" className="h-20 w-20 animate-stamp">
                <defs>
                  <path
                    id="stamp-circle"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <text
                  fill="var(--accent)"
                  fontSize="8.2"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="2.2"
                >
                  <textPath href="#stamp-circle">
                    SAI PRASANNA · AI &amp; DATA SCIENCE ·
                  </textPath>
                </text>
              </svg>
              <span className="absolute font-display text-sm font-bold text-[var(--accent)]">
                sp
              </span>
            </div>
          </div>

          {/* Right Narrative Bio & Hairline Metadata */}
          <div className="md:col-span-7 space-y-6">
            {PROFILE_CONFIG.aboutBio.map((para, i) => (
              <p key={i} className="text-base md:text-lg leading-relaxed text-[var(--ink)]/90">
                {para}
              </p>
            ))}

            <div className="pt-4 border-t border-hairline divide-y divide-[var(--surface-border)]">
              {PROFILE_CONFIG.aboutMetadata.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--ink-soft)]">
                    {row.label}
                  </span>
                  <span className="text-sm font-medium text-[var(--ink)]">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. The Toolkit (3-Column Hairline Grid) */}
      <section className="border-t border-hairline py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
            CAPABILITIES
          </div>
          <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold tracking-tight">
            The <span className="italic text-[var(--accent)]">toolkit</span>
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {PROFILE_CONFIG.toolkit.map((col) => (
              <div key={col.title} className="border-t border-hairline pt-6">
                <h3 className="font-display text-2xl font-semibold text-[var(--ink)]">
                  {col.title}
                </h3>
                <div className="mt-6 divide-y divide-[var(--surface-border)]">
                  {col.items.map((item) => (
                    <div key={item.name} className="py-3.5">
                      <div className="text-sm font-semibold text-[var(--ink)]">{item.name}</div>
                      <div className="mt-0.5 text-xs text-[var(--ink-soft)]">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. The Story So Far (Horizontal Row of Numbered Milestone Cards) */}
      <section className="border-t border-hairline py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
            MILESTONES
          </div>
          <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold tracking-tight">
            The story <span className="italic text-[var(--accent)]">so far</span>
          </h2>

          <div className="custom-scroll mt-10 flex gap-4 overflow-x-auto pb-4">
            {PROFILE_CONFIG.timeline.map((m) => (
              <div
                key={m.index}
                className="flex min-w-[240px] max-w-[260px] shrink-0 flex-col justify-between rounded-2xl border border-hairline bg-[var(--surface)] p-5"
              >
                <div>
                  <div className="font-mono-tech text-[10.5px] tracking-[0.18em] text-[var(--accent)]">
                    {m.year}
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
                    {m.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-soft)]">{m.detail}</p>
                </div>
                <div className="mt-8 font-display text-4xl font-semibold text-[var(--ink)]/15">
                  {m.index}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Shipping Log (Warm Amber Grid + Live Verified GitHub 2x3 Repo Cards) */}
      <section className="border-t border-hairline py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
                GITHUB · @{PROFILE_CONFIG.githubUsername}
              </div>
              <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold tracking-tight">
                Shipping <span className="italic text-[var(--accent)]">log</span>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-hairline px-3 py-1 font-mono-tech text-[10.5px] uppercase text-[var(--ink-soft)]">
                API: {repoSource}
              </span>
              <button
                type="button"
                onClick={onRefreshRepos}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-1.5 font-mono-tech text-[11px] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${loadingRepos ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Warm Amber Contribution Cadence Grid */}
          <div className="mt-8 overflow-x-auto rounded-2xl border border-hairline bg-[var(--surface)] p-5">
            <div className="grid grid-flow-col grid-rows-7 gap-1.5 min-w-[620px]">
              {heatmapCells.map((val, idx) => (
                <div
                  key={idx}
                  className="h-3.5 w-3.5 rounded-[3px]"
                  style={{
                    backgroundColor: 'var(--accent)',
                    opacity: val > 0.78 ? 0.92 : val > 0.56 ? 0.55 : val > 0.35 ? 0.25 : 0.08
                  }}
                />
              ))}
            </div>
          </div>

          {/* 2x3 Grid of Verified Repositories */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayRepos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="VIEW"
                className="group flex flex-col justify-between rounded-2xl border border-hairline bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] text-[var(--accent)]">
                      {repo.language || 'Code'}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--ink-soft)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
                    {repo.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--ink-soft)]">
                    {repo.description || 'Verified repository documented in README.md.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-4 border-t border-hairline pt-3 font-mono-tech text-[11px] text-[var(--ink-soft)]">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {repo.stargazers_count}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3.5 w-3.5" />
                    {repo.forks_count}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
