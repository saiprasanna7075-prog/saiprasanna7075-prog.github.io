import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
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
  const [activeStage, setActiveStage] = useState(0);
  const [roomFailed, setRoomFailed] = useState(!webglSupported);
  const stageRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stage ?? '0');
            setActiveStage(idx);
          }
        });
      },
      { threshold: 0.45 }
    );

    stageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [projects.length]);

  const scrollToStage = (idx: number) => {
    const el = stageRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <div className="relative">
      {/* Fixed 3D Gallery Studio Backdrop */}
      <div className="fixed inset-0 z-0">
        {!roomFailed ? (
          <SceneErrorBoundary onSwitchTo2D={() => setRoomFailed(true)}>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-end justify-end bg-[var(--bg)] p-6 font-mono-tech text-xs text-[var(--accent)]">
                  PREPARING STUDIO GALLERY...
                </div>
              }
            >
              <StudioRoomCanvas
                projects={projects}
                activeStage={activeStage}
                theme={theme}
                reducedMotion={reducedMotion}
                onOpenProject={(proj) => onNavigate('case-study', proj.id, proj.shortTitle)}
                onOpenAbout={() => onNavigate('about', undefined, 'About')}
              />
            </Suspense>
          </SceneErrorBoundary>
        ) : (
          <div className="h-full w-full bg-[var(--bg)]" />
        )}
      </div>

      {/* Foreground Editorial Content */}
      <div className="relative z-10 pointer-events-none">
        {/* Stage 0: Modern + Traditional Hero with Real Profile Photo Projection */}
        <section
          ref={(el) => {
            stageRefs.current[0] = el;
          }}
          data-stage="0"
          className="mx-auto flex min-h-screen max-w-7xl items-center px-6 pt-24 pb-16 md:px-10"
        >
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Intro Card */}
            <div className="pointer-events-auto lg:col-span-7 rounded-3xl border border-hairline bg-[var(--bg)]/94 p-7 shadow-xl backdrop-blur-xl md:p-10 traditional-motif">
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
                  onClick={() => scrollToStage(1)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 font-mono-tech text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
                >
                  Explore Projects <ArrowDown className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('work', undefined, 'Work')}
                  className="rounded-full border border-[var(--accent)]/50 bg-[var(--surface)] px-5 py-3 font-mono-tech text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10 cursor-pointer"
                >
                  Selected Work ({String(projects.length).padStart(2, '0')})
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

            {/* Right: Profile Photo Projection Card (Traditional-Modern Ornamental Frame) */}
            <div className="pointer-events-auto lg:col-span-5 flex justify-center lg:justify-end">
              <button
                type="button"
                data-cursor="ABOUT"
                onClick={() => onNavigate('about', undefined, 'About')}
                className="group relative w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[var(--accent)]/60 bg-[var(--surface)] p-3 shadow-2xl transition-transform duration-500 hover:-translate-y-1 cursor-pointer"
              >
                {/* Decorative Traditional Corner Brackets */}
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
                  {/* Soft Warm Gold Projection Vignette */}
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

        {/* Stages 1..6: Expressive Alternating Showcase (Bright, Clear Pictures + Project Story) */}
        <section className="mx-auto max-w-7xl space-y-12 px-6 py-8 md:px-10">
          {projects.map((proj, idx) => {
            const imageFirst = idx % 2 === 0;
            return (
              <article
                key={proj.id}
                ref={(el) => {
                  stageRefs.current[idx + 1] = el;
                }}
                data-stage={idx + 1}
                className="pointer-events-auto grid grid-cols-1 overflow-hidden rounded-3xl border border-hairline bg-[var(--bg)]/95 shadow-xl backdrop-blur-xl lg:grid-cols-12"
              >
                {/* Real-World Project Photograph */}
                <div
                  className={`relative aspect-[16/10] lg:aspect-auto lg:col-span-7 overflow-hidden bg-[var(--surface)] ${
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

                {/* Expressive Storytelling & Verified Highlights */}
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

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-hairline bg-[var(--surface)] p-3.5">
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

        {/* Stage 7: About & Portrait Bridge */}
        <section
          ref={(el) => {
            stageRefs.current[projects.length + 1] = el;
          }}
          data-stage={projects.length + 1}
          className="mx-auto max-w-7xl px-6 py-16 md:px-10"
        >
          <div className="pointer-events-auto grid grid-cols-1 items-center gap-8 rounded-3xl border border-hairline bg-[var(--bg)]/95 p-7 shadow-xl md:grid-cols-12 md:p-10 traditional-motif">
            <div className="md:col-span-4 overflow-hidden rounded-2xl border border-[var(--accent)]/50 aspect-square">
              <img
                src="/images/github-avatar.png"
                alt="Sai Prasanna Anjaneyulu"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="md:col-span-8">
              <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
                07 · ABOUT &amp; CREDENTIALS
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

        <div className="pointer-events-auto">
          <EditorialFooter onNavigate={onNavigate} />
        </div>
      </div>
    </div>
  );
};
