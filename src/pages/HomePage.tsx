import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, RouteView, ThemeMode } from '../types/portfolio';
import { SceneErrorBoundary } from '../components/three/SceneErrorBoundary';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

const StudioRoomCanvas = lazy(() =>
  import('../components/room/StudioRoomCanvas').then((m) => ({ default: m.StudioRoomCanvas }))
);

interface HomePageProps {
  projects: EnrichedProject[];
  theme: ThemeMode;
  reducedMotion: boolean;
  webglSupported: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  theme,
  reducedMotion,
  webglSupported,
  onNavigate
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredProj, setHoveredProj] = useState<EnrichedProject | null>(null);
  const [roomFailed, setRoomFailed] = useState(!webglSupported);
  const galleryRef = useRef<HTMLElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);

  const activeProject = hoveredProj ?? projects[activeIndex];

  const stepCarousel = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + projects.length) % projects.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') stepCarousel(1);
      else if (e.key === 'ArrowLeft') stepCarousel(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projects.length]);

  const scrollToSection = (el: HTMLElement | null) => {
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. Clean Editorial Hero with Real GitHub Profile Portrait Projection */}
      <section className="mx-auto max-w-7xl px-6 pt-28 pb-12 md:px-10 md:pt-32 md:pb-16">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-hairline bg-[var(--surface)] p-7 shadow-xl md:p-10 traditional-motif">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              <Sparkles className="h-3 w-3" />
              {PROFILE_CONFIG.roleEyebrow}
            </div>

            <h1 className="mt-5 font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
              Sai Prasanna <span className="italic text-[var(--accent)]">Anjaneyulu</span>
            </h1>

            <p className="mt-4 text-base md:text-lg text-[var(--ink-soft)] leading-relaxed">
              {PROFILE_CONFIG.identity}.{' '}
              <span className="text-[var(--ink)] font-medium">{PROFILE_CONFIG.tagline}</span>
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection(galleryRef.current)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 font-mono-tech text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
              >
                View 3D Showcase <ArrowDown className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection(showcaseRef.current)}
                className="rounded-full border border-[var(--accent)]/50 bg-[var(--bg)] px-5 py-3 font-mono-tech text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10 cursor-pointer"
              >
                Explore Projects ({String(projects.length).padStart(2, '0')})
              </button>

              <button
                type="button"
                onClick={() => onNavigate('about', undefined, 'About')}
                className="font-mono-tech text-xs text-[var(--ink-soft)] underline-offset-4 hover:text-[var(--accent)] hover:underline cursor-pointer"
              >
                About Sai →
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <button
              type="button"
              data-cursor="ABOUT"
              onClick={() => onNavigate('about', undefined, 'About')}
              className="group relative w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[var(--accent)]/60 bg-[var(--surface)] p-3 shadow-2xl transition-transform duration-500 hover:-translate-y-1 cursor-pointer"
            >
              <div className="pointer-events-none absolute top-2 left-2 h-5 w-5 border-t-2 border-l-2 border-[var(--accent)] rounded-tl-lg z-10" />
              <div className="pointer-events-none absolute top-2 right-2 h-5 w-5 border-t-2 border-r-2 border-[var(--accent)] rounded-tr-lg z-10" />
              <div className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-[var(--accent)] rounded-bl-lg z-10" />
              <div className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-[var(--accent)] rounded-br-lg z-10" />

              <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
                <img
                  src="/images/github-avatar.png"
                  alt="Sai Prasanna Anjaneyulu"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#162428]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                  <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#e0a14a] uppercase">
                    PROFILE PROJECTION · AMRITA
                  </div>
                  <div className="mt-1 font-display text-xl font-semibold text-[#faf6ee]">
                    {PROFILE_CONFIG.fullName}
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Interactive One-by-One 3D Carousel Stage */}
      <section ref={galleryRef} className="mx-auto max-w-7xl px-6 pb-16 md:px-10">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
              ONE-BY-ONE 3D EXHIBITION CAROUSEL
            </div>
            <h2 className="mt-1.5 font-display text-3xl md:text-4xl font-semibold tracking-tight">
              Step through each <span className="italic text-[var(--accent)]">3D exhibit</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {projects.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3 py-1.5 font-mono-tech text-[11px] transition cursor-pointer ${
                  activeIndex === idx
                    ? 'bg-[var(--accent)] font-semibold text-[#faf6ee]'
                    : 'border border-hairline bg-[var(--surface)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {String(p.index).padStart(2, '0')} · {p.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="relative h-[500px] sm:h-[580px] w-full overflow-hidden rounded-3xl border border-hairline bg-[var(--surface)] shadow-2xl">
          {!roomFailed ? (
            <SceneErrorBoundary onSwitchTo2D={() => setRoomFailed(true)}>
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center font-mono-tech text-xs text-[var(--accent)]">
                    LOADING 3D CAROUSEL...
                  </div>
                }
              >
                <StudioRoomCanvas
                  projects={projects}
                  activeIndex={activeIndex}
                  theme={theme}
                  reducedMotion={reducedMotion}
                  onSelectIndex={setActiveIndex}
                  onOpenProject={(proj) => onNavigate('case-study', proj.id, proj.shortTitle)}
                  onOpenAbout={() => onNavigate('about', undefined, 'About')}
                  onHoverProject={setHoveredProj}
                />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono-tech text-xs text-[var(--ink-soft)]">
              3D Carousel unavailable on this device — explore the photographic cards below.
            </div>
          )}

          {/* Left / Right One-by-One 3D Carousel Controls */}
          <button
            type="button"
            onClick={() => stepCarousel(-1)}
            aria-label="Previous 3D Project"
            className="glass-editorial absolute left-4 top-1/2 -translate-y-1/2 rounded-full p-3 text-[var(--ink)] shadow-lg transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => stepCarousel(1)}
            aria-label="Next 3D Project"
            className="glass-editorial absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-3 text-[var(--ink)] shadow-lg transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Bottom Focused Exhibit HUD Bar */}
          {activeProject && (
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
              <div className="pointer-events-auto glass-editorial flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3.5 shadow-xl max-w-3xl w-full">
                <div className="min-w-0 flex-1">
                  <div className="font-mono-tech text-[10.5px] tracking-widest text-[var(--accent)] uppercase">
                    {String(activeProject.index).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {activeProject.domain}
                  </div>
                  <div className="truncate font-display text-lg font-semibold text-[var(--ink)]">
                    {activeProject.title}
                  </div>
                  <p className="hidden sm:block truncate text-xs text-[var(--ink-soft)]">
                    {activeProject.roomSummary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-hairline px-3.5 py-2 font-mono-tech text-[11px] text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    GitHub <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('case-study', activeProject.id, activeProject.shortTitle)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[var(--bg)] cursor-pointer"
                  >
                    Case Study <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Expressive Alternating Showcase */}
      <section ref={showcaseRef} className="mx-auto max-w-7xl space-y-12 px-6 py-8 md:px-10">
        {projects.map((proj, idx) => {
          const imageFirst = idx % 2 === 0;
          return (
            <article
              key={proj.id}
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-hairline bg-[var(--surface)] shadow-xl lg:grid-cols-12"
            >
              <div
                className={`relative aspect-[16/10] lg:aspect-auto lg:col-span-7 overflow-hidden ${
                  imageFirst ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <img
                  src={proj.previewImage}
                  alt={proj.title}
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />
                <div className="absolute top-4 left-4 rounded-full border border-[var(--accent)]/60 bg-[var(--bg)]/90 px-3.5 py-1 font-mono-tech text-[10.5px] font-semibold tracking-widest text-[var(--accent)]">
                  {String(proj.index).padStart(2, '0')} · {proj.statusLabel}
                </div>
              </div>

              <div
                className={`flex flex-col justify-between p-7 md:p-9 lg:col-span-5 ${
                  imageFirst ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <div>
                  <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent-2)] uppercase">
                    {proj.domain}
                  </div>

                  <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight text-[var(--ink)]">
                    {proj.title}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
                    {proj.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-xs text-[var(--ink)]/85 list-disc pl-4">
                    {proj.builtItems.slice(0, 2).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-hairline bg-[var(--bg)] p-3.5">
                    {proj.kpis.slice(0, 2).map((kpi) => (
                      <div key={kpi.label}>
                        <div className="font-display text-lg font-semibold text-[var(--ink)]">
                          {kpi.value}
                        </div>
                        <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-soft)]">
                          {kpi.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    data-cursor="VIEW"
                    onClick={() => onNavigate('case-study', proj.id, proj.shortTitle)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
                  >
                    Case Study <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-hairline px-4 py-2.5 font-mono-tech text-xs text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  {proj.resolvedLiveUrl && (
                    <a
                      href={proj.resolvedLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-hairline px-4 py-2.5 font-mono-tech text-xs text-[var(--accent-2)] hover:border-[var(--accent-2)]"
                    >
                      Live <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* 4. About Bridge */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-10">
        <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-hairline bg-[var(--surface)] p-7 shadow-xl md:grid-cols-12 md:p-10 traditional-motif">
          <div className="md:col-span-4 overflow-hidden rounded-2xl border border-[var(--accent)]/50 aspect-square">
            <img
              src="/images/github-avatar.png"
              alt="Sai Prasanna Anjaneyulu"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="md:col-span-8">
            <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
              ABOUT &amp; CREDENTIALS
            </div>
            <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold text-[var(--ink)]">
              Where tradition of craft meets <span className="italic text-[var(--accent)]">modern AI</span>.
            </h2>
            <p className="mt-3 text-sm md:text-base leading-relaxed text-[var(--ink-soft)]">
              {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Explore my complete technical
              toolkit, milestones, and live GitHub shipping log.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about', undefined, 'About')}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--bg)] cursor-pointer"
              >
                Open About Page <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact', undefined, 'Contact')}
                className="rounded-full border border-[var(--accent)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--accent)] cursor-pointer"
              >
                Get in touch
              </button>
            </div>
          </div>
        </div>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
