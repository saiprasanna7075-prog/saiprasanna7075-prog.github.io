import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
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
      { threshold: 0.48 }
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
      {/* Fixed 3D Room Canvas Backdrop */}
      <div className="fixed inset-0 z-0">
        {!roomFailed ? (
          <SceneErrorBoundary onSwitchTo2D={() => setRoomFailed(true)}>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[var(--bg)] font-mono-tech text-xs text-[var(--accent)]">
                  PREPARING 3D STUDIO ROOM...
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

      {/* Scroll-Driven Editorial Overlay Stages */}
      <div className="relative z-10 pointer-events-none">
        {/* Stage 0: Hero */}
        <section
          ref={(el) => {
            stageRefs.current[0] = el;
          }}
          data-stage="0"
          className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 pt-24 pb-16 md:px-10"
        >
          <div className="pointer-events-auto max-w-xl glass-editorial rounded-3xl p-7 md:p-9">
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              {PROFILE_CONFIG.roleEyebrow}
            </div>

            <h1 className="mt-4 font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-[0.95] tracking-[-0.03em] text-[var(--ink)]">
              Sai Prasanna <span className="italic text-[var(--accent)]">Anjaneyulu</span>
            </h1>

            <p className="mt-4 text-base text-[var(--ink-soft)] leading-relaxed">
              Every object in this studio is a verified project from my GitHub.{' '}
              <span className="text-[var(--ink)] font-medium">{PROFILE_CONFIG.tagline}</span>
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToStage(1)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
              >
                Step inside <ArrowDown className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('work', undefined, 'Work')}
                className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--ink-soft)] underline-offset-4 hover:text-[var(--accent)] hover:underline cursor-pointer"
              >
                SKIP TO ALL WORK
              </button>
            </div>

            <p className="mt-5 font-mono-tech text-[10.5px] leading-relaxed text-[var(--ink-soft)]">
              psst — click any 3D object, knock the mug, double-click the lamp. ⌘K for everything.
            </p>
          </div>
        </section>

        {/* Stages 1..6: One Scroll Stage per Verified GitHub Repo */}
        {projects.map((proj, idx) => (
          <section
            key={proj.id}
            ref={(el) => {
              stageRefs.current[idx + 1] = el;
            }}
            data-stage={idx + 1}
            className="mx-auto flex min-h-[82vh] max-w-7xl items-center px-6 py-12 md:px-10"
          >
            <div className="pointer-events-auto glass-editorial max-w-md rounded-3xl p-6 md:p-7">
              <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
                {String(proj.index).padStart(2, '0')} / {proj.roomObject} · {proj.statusLabel}
              </div>

              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
                {proj.title}
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-soft)]">
                {proj.roomSummary}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-hairline pt-4">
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

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => onNavigate('case-study', proj.id, proj.shortTitle)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
                >
                  Case study <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-tech text-[10.5px] text-[var(--ink-soft)]">
                  or click {proj.roomObject.toLowerCase()}
                </span>
              </div>
            </div>
          </section>
        ))}

        {/* Stage 7: The Wall -> About */}
        <section
          ref={(el) => {
            stageRefs.current[projects.length + 1] = el;
          }}
          data-stage={projects.length + 1}
          className="mx-auto flex min-h-[72vh] max-w-7xl items-center px-6 py-12 md:px-10"
        >
          <div className="pointer-events-auto glass-editorial max-w-md rounded-3xl p-6 md:p-7">
            <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              07 / The Wall · Credentials
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)]">
              Education &amp; <span className="italic text-[var(--accent)]">toolkit</span>.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-soft)]">
              {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Explore the full toolkit,
              engineering timeline, and live GitHub shipping log.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about', undefined, 'About')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[var(--bg)] cursor-pointer"
              >
                About Sai <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('work', undefined, 'Work')}
                className="rounded-full border border-hairline px-4 py-2 font-mono-tech text-[11px] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                All work ({String(projects.length).padStart(2, '0')})
              </button>
            </div>
          </div>
        </section>

        {/* Closing Room Prompt */}
        <section className="mx-auto max-w-7xl px-6 pb-20 md:px-10">
          <div className="pointer-events-auto glass-editorial flex flex-col items-start justify-between gap-4 rounded-3xl p-7 sm:flex-row sm:items-center">
            <div>
              <div className="font-mono-tech text-[11px] tracking-widest text-[var(--accent)] uppercase">
                ROOM COMPLETE
              </div>
              <p className="mt-1 font-display text-2xl text-[var(--ink)]">
                That&apos;s the room. Now the details.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('work', undefined, 'Work')}
                className="rounded-full bg-[var(--ink)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--bg)] cursor-pointer"
              >
                All work
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact', undefined, 'Contact')}
                className="rounded-full border border-hairline px-5 py-2.5 font-mono-tech text-xs text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                Get in touch
              </button>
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
