import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import gsap from 'gsap';
import { EnrichedProject, RouteView } from '../../types/portfolio';
import { SceneErrorBoundary } from '../three/SceneErrorBoundary';

const ProjectverseCanvas = lazy(() =>
  import('./ProjectverseCanvas').then((m) => ({ default: m.ProjectverseCanvas }))
);

interface ProjectverseSectionProps {
  projects: EnrichedProject[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  reducedMotion: boolean;
  webglSupported: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Carefully spaced desktop label anchor coordinates matching each of the 7
 * staggered background islands in the right 65% cosmic sky so labels sit right
 * under their orbital worlds and never overlap each other.
 */
const BG_LABEL_ANCHORS: Array<{ left: string; top: string }> = [
  { left: '16%', top: '26%' },  // Slot 0: upper-left of right stage (clear of 35% info col)
  { left: '80%', top: '25%' },  // Slot 1: upper-right
  { left: '16%', top: '69%' },  // Slot 2: lower-left (clear of 04 KPI card)
  { left: '81%', top: '68%' },  // Slot 3: lower-right
  { left: '46%', top: '12%' },  // Slot 4: zenith top
  { left: '29%', top: '81%' },  // Slot 5: lower far-left
  { left: '63%', top: '80%' }   // Slot 6: lower far-right
];

const FEATURE_ICONS = [
  <Sparkles key="0" className="h-4 w-4 text-[#FFCA55]" />,
  <Cpu key="1" className="h-4 w-4 text-[#00E5FF]" />,
  <Activity key="2" className="h-4 w-4 text-[#22C55E]" />,
  <ShieldCheck key="3" className="h-4 w-4 text-[#8B5CF6]" />
];

export const ProjectverseSection: React.FC<ProjectverseSectionProps> = ({
  projects,
  activeIndex,
  onSelectIndex,
  reducedMotion,
  webglSupported,
  onNavigate,
  sectionRef
}) => {
  const internalRef = useRef<HTMLElement | null>(null);
  const resolvedRef = sectionRef ?? internalRef;
  const infoRef = useRef<HTMLDivElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastWheelStepAt = useRef(0);

  const [webglFailed, setWebglFailed] = useState(!webglSupported);
  const [hoveredIsland, setHoveredIsland] = useState<EnrichedProject | null>(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const activeProject = projects[activeIndex] ?? projects[0];

  const stepProject = useCallback(
    (delta: number) => {
      onSelectIndex((activeIndex + delta + projects.length) % projects.length);
    },
    [activeIndex, projects.length, onSelectIndex]
  );

  // GSAP staggered project panel transition when activeIndex changes
  useEffect(() => {
    if (!infoRef.current || reducedMotion) return;
    const targets = infoRef.current.querySelectorAll('.pv-anim');
    gsap.killTweensOf(targets);
    gsap.fromTo(
      targets,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out' }
    );
  }, [activeIndex, reducedMotion]);

  // Keyboard arrow navigation when Projectverse section is in view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const el = resolvedRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.65 && rect.bottom > window.innerHeight * 0.35;
      if (!inView) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (e.key === 'ArrowDown' && activeIndex === projects.length - 1) return;
        e.preventDefault();
        stepProject(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (e.key === 'ArrowUp' && activeIndex === 0) return;
        e.preventDefault();
        stepProject(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, projects.length, resolvedRef, stepProject]);

  // Boundary-aware wheel navigation on desktop
  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (window.innerWidth < 1024 || Math.abs(e.deltaY) < 28) return;
    const el = resolvedRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fillsScreen = rect.top <= 96 && rect.bottom >= window.innerHeight - 96;
    if (!fillsScreen) return;

    const now = Date.now();
    if (e.deltaY > 0 && activeIndex < projects.length - 1) {
      e.preventDefault();
      if (now - lastWheelStepAt.current > 680) {
        lastWheelStepAt.current = now;
        stepProject(1);
      }
    } else if (e.deltaY < 0 && activeIndex > 0) {
      e.preventDefault();
      if (now - lastWheelStepAt.current > 680) {
        lastWheelStepAt.current = now;
        stepProject(-1);
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.changedTouches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepProject(dx < 0 ? 1 : -1);
    }
  };

  // Non-overlapping background island pills mapped to staggered orbit slots
  const backgroundLabels = useMemo(() => {
    let cursor = 0;
    return projects
      .map((proj, idx) => {
        if (idx === activeIndex) return null;
        const anchor = BG_LABEL_ANCHORS[cursor % BG_LABEL_ANCHORS.length];
        cursor += 1;
        return { project: proj, idx, anchor };
      })
      .filter((item): item is { project: EnrichedProject; idx: number; anchor: { left: string; top: string } } =>
        Boolean(item)
      );
  }, [projects, activeIndex]);

  return (
    <section
      id="projects-showcase"
      ref={resolvedRef}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-screen w-full overflow-hidden bg-[#020810] text-[#F5F7FA]"
    >
      {/* FULL-BLEED COSMIC 3D CANVAS STAGE */}
      <div className="relative h-[370px] w-full sm:h-[440px] lg:absolute lg:inset-0 lg:h-full">
        {!webglFailed ? (
          <SceneErrorBoundary onSwitchTo2D={() => setWebglFailed(true)}>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[#020810] font-orbitron text-xs tracking-[0.28em] text-[#00E5FF]">
                  ENTERING PROJECTVERSE...
                </div>
              }
            >
              <ProjectverseCanvas
                projects={projects}
                activeIndex={activeIndex}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onSelectIndex={onSelectIndex}
                onHoverIsland={setHoveredIsland}
              />
            </Suspense>
          </SceneErrorBoundary>
        ) : (
          <div className="relative h-full w-full overflow-hidden bg-[#041525]">
            <img
              src={`/images/projectverse/islands/${activeProject.repoSlug}.jpg`}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = activeProject.previewImage;
              }}
              alt={activeProject.title}
              className="h-full w-full object-contain p-6"
            />
          </div>
        )}

        {/* Mobile Top PROJECTVERSE Header overlay cleanly positioned above active island */}
        <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex flex-col items-center px-4 text-center lg:hidden">
          <div className="font-orbitron text-[9px] tracking-[0.35em] text-[#00E5FF] uppercase">
            PROJECTVERSE · BEYOND THE CODE
          </div>
          <h2 className="mt-0.5 font-exo text-2xl font-extrabold italic tracking-tight">
            <span className="text-[#F5F7FA]">PROJECT</span>
            <span className="bg-gradient-to-r from-[#D4AF37] via-[#FFCA55] to-[#D4AF37] bg-clip-text text-transparent">
              VERSE
            </span>
          </h2>
        </div>

        {/* Dark atmospheric readability gradient scrim on the left 35% + soft bottom blend */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(2,8,16,0.94) 0%, rgba(2,8,16,0.82) 32%, rgba(2,8,16,0.34) 48%, rgba(2,8,16,0.04) 68%, transparent 100%)'
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#020810] to-transparent"
        />
      </div>

      {/* DESKTOP RIGHT 65% NON-OVERLAPPING FLOATING BACKGROUND ISLAND LABELS */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-[64%] lg:block">
        {backgroundLabels.map(({ project, idx, anchor }) => {
          const isHovered = hoveredIsland?.id === project.id;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              style={{ left: anchor.left, top: anchor.top }}
              className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 backdrop-blur-md transition duration-300 cursor-pointer ${
                isHovered
                  ? 'border-[#FFCA55] bg-[#041525]/90 text-[#FFCA55] shadow-[0_0_16px_rgba(255,202,85,0.4)] scale-105'
                  : 'border-[#00E5FF]/30 bg-[#020810]/70 text-[#A8B4C4] hover:border-[#00E5FF] hover:text-[#F5F7FA]'
              }`}
              aria-label={`Fly to Project ${String(project.index).padStart(2, '0')} ${project.shortTitle}`}
            >
              <Layers className="h-3 w-3 text-[#00E5FF]" />
              <span className="font-mono-tech text-[10px] font-semibold text-[#D4AF37]">
                {String(project.index).padStart(2, '0')}
              </span>
              <span className="font-space text-[11px] font-medium whitespace-nowrap">
                {project.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* LEFT 35% FOREGROUND PROJECT INFORMATION PANEL */}
      <div className="relative z-20 mx-auto flex max-w-[1600px] flex-col justify-between px-6 pt-4 pb-8 sm:px-10 lg:min-h-screen lg:pointer-events-none lg:flex-row lg:items-center lg:py-24">
        <div
          ref={infoRef}
          className="lg:pointer-events-auto w-full lg:w-[37%] xl:w-[35%]"
        >
          {/* Desktop Branding Header */}
          <div className="hidden lg:block">
            <div className="pv-anim font-orbitron text-[11px] font-semibold tracking-[0.34em] text-[#00E5FF] uppercase">
              PROJECTVERSE
            </div>
            <h2 className="pv-anim mt-1 font-exo text-5xl font-extrabold italic leading-none tracking-tight xl:text-6xl">
              <span className="text-[#F5F7FA]">PROJECT</span>
              <span className="bg-gradient-to-r from-[#D4AF37] via-[#FFCA55] to-[#D4AF37] bg-clip-text text-transparent">
                VERSE
              </span>
            </h2>
            <p className="pv-anim mt-1.5 font-space text-sm tracking-[0.18em] text-[#A8B4C4] uppercase">
              Beyond the Code
            </p>
          </div>

          {/* Current Project Counter & Title */}
          <div className="pv-anim mt-2 flex items-center gap-3 font-mono-tech text-xs lg:mt-7">
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#FFCA55]/50 bg-[#041525]/80 px-2.5 py-0.5 font-bold text-[#FFCA55] shadow-[0_0_14px_rgba(255,202,85,0.28)]">
              {String(activeProject.index).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </span>
            <span className="text-[#00E5FF] tracking-[0.16em] uppercase">
              {activeProject.domain}
            </span>
          </div>

          <h3 className="pv-anim mt-3 font-space text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
            {activeProject.title}
          </h3>

          <p className="pv-anim mt-3 border-l-2 border-[#D4AF37] pl-4 text-sm leading-relaxed text-[#A8B4C4]">
            {activeProject.description}
          </p>

          {/* 4 Verified Project Feature Cards */}
          <div className="pv-anim mt-5 grid grid-cols-2 gap-2.5">
            {activeProject.kpis.slice(0, 4).map((kpi, idx) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-[#D4AF37]/22 bg-[#041525]/72 p-3 backdrop-blur-md transition hover:border-[#00E5FF]/55"
              >
                <div className="flex items-center justify-between">
                  {FEATURE_ICONS[idx % FEATURE_ICONS.length]}
                  <span className="font-mono-tech text-[9px] text-[#A8B4C4]/60">0{idx + 1}</span>
                </div>
                <div className="mt-1.5 font-space text-xs font-semibold text-[#F5F7FA] sm:text-sm">
                  {kpi.value}
                </div>
                <div className="text-[11px] text-[#A8B4C4] leading-snug">{kpi.label}</div>
              </div>
            ))}
          </div>

          {/* 3 Action Buttons: View Project (Live Demo or Case Study), GitHub, Case Study */}
          <div className="pv-anim mt-6 flex flex-wrap items-center gap-3">
            {activeProject.resolvedLiveUrl ? (
              <a
                href={activeProject.resolvedLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFCA55] to-[#D4AF37] px-5 py-2.5 font-space text-xs font-bold tracking-wide text-[#020810] shadow-[0_0_24px_rgba(255,202,85,0.42)] transition duration-300 hover:scale-[1.03]"
              >
                <Eye className="h-3.5 w-3.5" />
                View Project
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('case-study', activeProject.id, activeProject.shortTitle)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFCA55] to-[#D4AF37] px-5 py-2.5 font-space text-xs font-bold tracking-wide text-[#020810] shadow-[0_0_24px_rgba(255,202,85,0.42)] transition duration-300 hover:scale-[1.03] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                View Project
              </button>
            )}

            <a
              href={activeProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#A8B4C4]/35 bg-[#020810]/65 px-5 py-2.5 font-space text-xs font-medium text-[#F5F7FA] backdrop-blur-md transition hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
              </svg>
              GitHub
            </a>

            <button
              type="button"
              onClick={() => onNavigate('case-study', activeProject.id, activeProject.shortTitle)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/55 bg-[#041525]/70 px-5 py-2.5 font-space text-xs font-semibold text-[#00E5FF] backdrop-blur-md transition hover:bg-[#00E5FF]/15 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              Case Study
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM-CENTER CIRCULAR GOLDEN PREV/NEXT + GLOWING PROGRESS INDICATORS */}
      <div className="relative z-30 mx-auto flex max-w-2xl items-center justify-center gap-3 px-4 pb-6 lg:absolute lg:inset-x-0 lg:bottom-5 lg:pb-0">
        <button
          type="button"
          onClick={() => stepProject(-1)}
          aria-label="Previous Floating Island"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/75 bg-[#041525]/85 text-[#FFCA55] shadow-[0_0_16px_rgba(212,175,55,0.3)] backdrop-blur-md transition hover:scale-105 hover:border-[#FFCA55] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 rounded-full border border-[#00E5FF]/20 bg-[#020810]/80 px-3.5 py-2 backdrop-blur-md">
          {projects.map((proj, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`Select World ${String(proj.index).padStart(2, '0')} ${proj.shortTitle}`}
                title={`${String(proj.index).padStart(2, '0')} · ${proj.title}`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-8 bg-gradient-to-r from-[#D4AF37] to-[#FFCA55] shadow-[0_0_14px_rgba(255,202,85,0.75)]'
                    : 'w-2.5 bg-[#A8B4C4]/35 hover:bg-[#00E5FF]'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => stepProject(1)}
          aria-label="Next Floating Island"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/75 bg-[#041525]/85 text-[#FFCA55] shadow-[0_0_16px_rgba(212,175,55,0.3)] backdrop-blur-md transition hover:scale-105 hover:border-[#FFCA55] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
