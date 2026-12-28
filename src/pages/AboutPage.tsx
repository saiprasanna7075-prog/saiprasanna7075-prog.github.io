import React from 'react';
import { motion } from 'framer-motion';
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

const DOMAIN_SNAPSHOTS = [
  {
    eyebrow: 'PRECISION AGRICULTURE & GIS',
    title: 'Autonomous Field Telemetry',
    image: '/images/agrishield-ai.jpg',
    slug: 'agrishield-ai'
  },
  {
    eyebrow: 'INDUSTRIAL DIGITAL TWINS',
    title: '5-Axis CNC Condition Monitoring',
    image: '/images/smart-predictive-maintenance-ai.jpg',
    slug: 'smart-predictive-maintenance-ai'
  },
  {
    eyebrow: 'EDGE COMPUTER VISION',
    title: 'Pose-Estimation Safety Systems',
    image: '/images/fall-detection.jpg',
    slug: 'fall-detection'
  }
];

export const AboutPage: React.FC<AboutPageProps> = ({
  repos,
  repoSource,
  loadingRepos,
  onRefreshRepos,
  onNavigate
}) => {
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
    .slice(0, APPROVED_REPO_SLUGS.length);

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
          {/* Left Real GitHub Profile Portrait Projection & Rotating Stamp */}
          <div className="md:col-span-5 flex flex-col items-center md:items-start">
            <div className="relative w-full max-w-xs overflow-hidden rounded-3xl border-2 border-[var(--accent)]/60 bg-[var(--surface)] aspect-[3/4] shadow-2xl p-2">
              <div className="relative h-full w-full overflow-hidden rounded-2xl">
                <img
                  src="/images/github-avatar.png"
                  alt="Sai Prasanna Anjaneyulu"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#162428]/90 via-[#162428]/40 to-transparent p-5">
                  <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#e0a14a]">
                    AI &amp; DATA SCIENCE
                  </div>
                  <div className="font-display text-sm text-[#faf6ee]">
                    {PROFILE_CONFIG.institution}
                  </div>
                </div>
              </div>
            </div>

            {/* Rotating Gold Circular Stamp */}
            <div className="-mt-10 ml-auto mr-6 md:mr-10 flex h-24 w-24 items-center justify-center rounded-full border border-[var(--accent)]/60 bg-[var(--bg)] shadow-lg relative z-10">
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

      {/* 2. Real-World Engineering Domains Visual Strip */}
      <section className="border-t border-hairline py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
            APPLIED RESEARCH
          </div>
          <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold tracking-tight">
            Where models meet the <span className="italic text-[var(--accent)]">real world</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {DOMAIN_SNAPSHOTS.map((snap, idx) => (
              <motion.button
                key={snap.slug}
                type="button"
                data-cursor="VIEW"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                onClick={() => onNavigate('case-study', snap.slug, snap.title)}
                className="group overflow-hidden rounded-2xl border border-hairline bg-[var(--surface)] text-left transition hover:border-[var(--accent)] cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={snap.image}
                    alt={snap.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--accent)]">
                    {snap.eyebrow}
                  </div>
                  <div className="mt-1.5 font-display text-xl font-semibold text-[var(--ink)] group-hover:italic">
                    {snap.title}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. The Toolkit */}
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

      {/* 4. The Story So Far */}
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

      {/* 5. Shipping Log */}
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

        {/* Work & Resume CTAs matching Sai Hardhik's About end block */}
        <div className="mx-auto mt-14 flex max-w-6xl flex-wrap gap-3 px-6 md:px-10">
          <button
            type="button"
            onClick={() => onNavigate('work', undefined, 'Work')}
            className="pill-btn"
          >
            <span>See the work</span>
            <span className="disc">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resume', undefined, 'Resume')}
            className="pill-btn quiet glass"
          >
            <span>Resume</span>
            <span className="disc">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
