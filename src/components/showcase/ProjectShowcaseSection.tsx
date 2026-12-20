import React, { Suspense, lazy, useCallback, useEffect, useRef } from 'react';
import {
  Activity,
  ArrowRight,
  Box,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  FileText,
  Globe,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal
} from 'lucide-react';
import gsap from 'gsap';
import { EnrichedProject, RouteView } from '../../types/portfolio';
import { SceneErrorBoundary } from '../three/SceneErrorBoundary';

const ShowcaseStageCanvas = lazy(() =>
  import('./ShowcaseStageCanvas').then((m) => ({ default: m.ShowcaseStageCanvas }))
);

interface ProjectShowcaseSectionProps {
  projects: EnrichedProject[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  reducedMotion: boolean;
  webglSupported: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

function getTechIcon(tech: string) {
  const low = tech.toLowerCase();
  if (low.includes('three') || low.includes('3d')) return <Box className="h-3.5 w-3.5 text-[#00D9FF]" />;
  if (low.includes('postgres') || low.includes('prisma') || low.includes('neon'))
    return <Database className="h-3.5 w-3.5 text-[#22C55E]" />;
  if (low.includes('pytorch') || low.includes('xgb') || low.includes('yolo') || low.includes('gemini'))
    return <Cpu className="h-3.5 w-3.5 text-[#FFCA55]" />;
  if (low.includes('react') || low.includes('next') || low.includes('vite') || low.includes('pwa'))
    return <Globe className="h-3.5 w-3.5 text-[#00D9FF]" />;
  if (low.includes('python') || low.includes('fastapi') || low.includes('type'))
    return <Terminal className="h-3.5 w-3.5 text-[#D4AF37]" />;
  return <Layers className="h-3.5 w-3.5 text-[#00D9FF]" />;
}

const KPI_ICONS = [
  <Sparkles key="0" className="h-4 w-4 text-[#FFCA55] transition-transform duration-500 group-hover:rotate-12" />,
  <Cpu key="1" className="h-4 w-4 text-[#00D9FF] transition-transform duration-500 group-hover:scale-110" />,
  <Activity key="2" className="h-4 w-4 text-[#22C55E] transition-transform duration-500 group-hover:scale-110" />,
  <ShieldCheck key="3" className="h-4 w-4 text-[#D4AF37] transition-transform duration-500 group-hover:scale-110" />
];

export const ProjectShowcaseSection: React.FC<ProjectShowcaseSectionProps> = ({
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
  const infoPanelRef = useRef<HTMLDivElement | null>(null);
  const lastWheelStepAt = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [webglFailed, setWebglFailed] = React.useState(!webglSupported);

  const activeProject = projects[activeIndex] ?? projects[0];

  const stepProject = useCallback(
    (delta: number) => {
      const next = (activeIndex + delta + projects.length) % projects.length;
      onSelectIndex(next);
    },
    [activeIndex, projects.length, onSelectIndex]
  );

  // Split title cleanly so trailing accent words render in metallic gold
  const titleParts = React.useMemo(() => {
    const words = activeProject.title.trim().split(/\s+/);
    if (words.length <= 1) return { lead: activeProject.title, accent: '' };
    const accent = words.pop() || '';
    return { lead: words.join(' '), accent };
  }, [activeProject.title]);

  // GSAP staggered sequential entry animation on project switch
  useEffect(() => {
    if (!infoPanelRef.current || reducedMotion) return;
    const targets = infoPanelRef.current.querySelectorAll('.showcase-anim');
    gsap.killTweensOf(targets);
    gsap.fromTo(
      targets,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.065,
        ease: 'power3.out'
      }
    );
  }, [activeIndex, reducedMotion]);

  // Keyboard arrow navigation when showcase is visible in viewport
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

  // Boundary-aware wheel navigation inside desktop showcase stage
  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (window.innerWidth < 1024 || Math.abs(e.deltaY) < 28) return;
    const el = resolvedRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Activate wheel stepping only when the showcase fills most of the viewport
    const fillsScreen = rect.top <= 96 && rect.bottom >= window.innerHeight - 96;
    if (!fillsScreen) return;

    const now = Date.now();
    if (e.deltaY > 0 && activeIndex < projects.length - 1) {
      e.preventDefault();
      if (now - lastWheelStepAt.current > 650) {
        lastWheelStepAt.current = now;
        stepProject(1);
      }
    } else if (e.deltaY < 0 && activeIndex > 0) {
      e.preventDefault();
      if (now - lastWheelStepAt.current > 650) {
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

  return (
    <section
      id="projects-showcase"
      ref={resolvedRef}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-x-hidden bg-[#030B10] text-[#F5F5F5]"
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 72% 45%, rgba(7, 21, 28, 0.95) 0%, #030B10 70%)'
      }}
    >
      {/* Soft upper-right golden cinema ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[520px] rounded-full opacity-30 blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(255,202,85,0.45), transparent 70%)' }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-[1600px] flex-col lg:flex-row lg:items-center">
        {/* EXTREME LEFT — Desktop Vertical Project Timeline (01..08) */}
        <aside
          aria-label="Project Timeline Navigation"
          className="relative z-20 hidden w-20 shrink-0 flex-col items-center justify-center gap-3 py-12 lg:flex xl:w-24"
        >
          <button
            type="button"
            onClick={() => stepProject(-1)}
            aria-label="Previous Project"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF37]/30 text-[#A8B2BA] transition hover:border-[#FFCA55] hover:text-[#FFCA55] cursor-pointer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          <div className="relative flex flex-col items-center gap-3 py-2">
            {/* Thin vertical connecting hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 bottom-3 w-[1px] bg-gradient-to-b from-transparent via-[#D4AF37]/40 to-transparent"
            />

            {projects.map((proj, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Select Project ${String(proj.index).padStart(2, '0')} ${proj.shortTitle}`}
                  title={`${String(proj.index).padStart(2, '0')} · ${proj.title}`}
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full font-mono-tech text-[11px] transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'border border-[#FFCA55] bg-[#07151C] font-bold text-[#FFCA55] shadow-[0_0_20px_rgba(255,202,85,0.45)] scale-110'
                      : 'border border-white/10 bg-[#030B10]/90 text-[#A8B2BA] hover:border-[#D4AF37]/50 hover:text-[#F5F5F5]'
                  }`}
                >
                  {String(proj.index).padStart(2, '0')}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => stepProject(1)}
            aria-label="Next Project"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF37]/30 text-[#A8B2BA] transition hover:border-[#FFCA55] hover:text-[#FFCA55] cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </aside>

        {/* RIGHT ON DESKTOP / TOP ON MOBILE — 65% Width Immersive 3D Environment */}
        <div className="order-1 relative h-[390px] w-full sm:h-[460px] lg:order-2 lg:h-[88vh] lg:min-h-[680px] lg:w-[63%]">
          {!webglFailed ? (
            <SceneErrorBoundary onSwitchTo2D={() => setWebglFailed(true)}>
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center font-mono-tech text-xs tracking-[0.22em] text-[#00D9FF]">
                    INITIALIZING 3D ENVIRONMENT...
                  </div>
                }
              >
                <ShowcaseStageCanvas activeSlug={activeProject.repoSlug} reducedMotion={reducedMotion} />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <div className="relative h-full w-full overflow-hidden">
              <img
                src={activeProject.previewImage}
                alt={activeProject.title}
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030B10] via-transparent to-[#030B10]/60" />
            </div>
          )}

          {/* Edge-dissolve gradient masks so the 3D world blends seamlessly into #030B10 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-36 bg-gradient-to-r from-[#030B10] via-[#030B10]/65 to-transparent lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#030B10] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#030B10] to-transparent"
          />

          {/* Subtle interactive drag hint chip */}
          <div className="pointer-events-none absolute bottom-5 right-6 z-10 hidden items-center gap-2 rounded-full border border-[#00D9FF]/25 bg-[#07151C]/75 px-3.5 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] text-[#00D9FF] backdrop-blur-md sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
            DRAG TO ORBIT · {activeProject.roomObject.toUpperCase()}
          </div>
        </div>

        {/* MOBILE HORIZONTAL INDICATOR BAR (< lg) */}
        <div className="order-2 flex items-center gap-2 overflow-x-auto px-5 py-3 lg:hidden custom-scroll">
          {projects.map((proj, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition cursor-pointer ${
                  isSelected
                    ? 'border border-[#FFCA55] bg-[#07151C] font-bold text-[#FFCA55] shadow-[0_0_14px_rgba(255,202,85,0.4)]'
                    : 'border border-white/10 bg-[#07151C]/60 text-[#A8B2BA]'
                }`}
              >
                {String(proj.index).padStart(2, '0')} · {proj.shortTitle}
              </button>
            );
          })}
        </div>

        {/* LEFT ON DESKTOP / BELOW STAGE ON MOBILE — 35% Width Project Info Panel */}
        <div
          ref={infoPanelRef}
          className="order-3 relative z-10 flex w-full flex-col justify-center px-6 pt-4 pb-14 sm:px-8 lg:order-1 lg:w-[37%] lg:py-16 lg:pr-4 lg:pl-2"
        >
          {/* Project Index Counter & Subtitle */}
          <div className="showcase-anim flex flex-wrap items-center gap-2.5 font-space text-xs tracking-[0.2em] uppercase">
            <span className="font-mono-tech font-bold text-[#FFCA55]">
              PROJECT {String(activeProject.index).padStart(2, '0')}
            </span>
            <span className="text-[#A8B2BA]/50">/</span>
            <span className="font-mono-tech text-[#A8B2BA]">
              {String(projects.length).padStart(2, '0')}
            </span>
            <span className="text-[#00D9FF]">· {activeProject.domain}</span>
          </div>

          {/* Large Playfair Display Title with Metallic Gold Accent */}
          <h2 className="showcase-anim mt-3 font-showcase-display text-4xl font-bold leading-[1.06] tracking-tight text-[#F5F5F5] sm:text-5xl">
            {titleParts.lead}{' '}
            {titleParts.accent && (
              <span className="bg-gradient-to-r from-[#D4AF37] via-[#FFCA55] to-[#D4AF37] bg-clip-text text-transparent">
                {titleParts.accent}
              </span>
            )}
          </h2>

          {/* Subtitle */}
          <div className="showcase-anim mt-2 font-space text-sm font-medium tracking-wide text-[#00D9FF]">
            {activeProject.roomObject} — {activeProject.statusLabel}
          </div>

          {/* Full Untruncated Description with Metallic Gold Vertical Line */}
          <p className="showcase-anim mt-5 border-l-2 border-[#D4AF37] pl-4 text-sm leading-relaxed text-[#A8B2BA] sm:text-[15px]">
            {activeProject.description}
          </p>

          {/* 4 Dark Translucent Glass Feature Cards */}
          <div className="showcase-anim mt-6 grid grid-cols-2 gap-3">
            {activeProject.kpis.slice(0, 4).map((kpi, idx) => (
              <div
                key={kpi.label}
                className="group rounded-xl border border-[#D4AF37]/20 bg-[rgba(10,25,35,0.65)] p-3.5 backdrop-blur-md transition duration-300 hover:border-[#00D9FF]/50"
              >
                <div className="flex items-center justify-between">
                  {KPI_ICONS[idx % KPI_ICONS.length]}
                  <span className="font-mono-tech text-[9px] tracking-widest text-[#A8B2BA]/65">
                    0{idx + 1}
                  </span>
                </div>
                <div className="mt-2 font-space text-sm font-semibold text-[#F5F5F5]">
                  {kpi.value}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#A8B2BA]">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>

          {/* Tech Stack Pills with Technology Icons */}
          <div className="showcase-anim mt-5 flex flex-wrap gap-2">
            {activeProject.technologies.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07151C]/80 px-3 py-1 font-space text-[11px] text-[#F5F5F5]/90"
              >
                {getTechIcon(tech)}
                {tech}
              </span>
            ))}
          </div>

          {/* 3 Action Buttons: Live Demo (Gold Play), GitHub (Metallic Border), Case Study (Gold Outline + Arrow) */}
          <div className="showcase-anim mt-7 flex flex-wrap items-center gap-3">
            {activeProject.resolvedLiveUrl && (
              <a
                href={activeProject.resolvedLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFCA55] to-[#D4AF37] px-5 py-2.5 font-space text-xs font-bold tracking-wide text-[#030B10] shadow-[0_0_24px_rgba(255,202,85,0.36)] transition duration-300 hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(255,202,85,0.58)]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Live Demo
              </a>
            )}

            <a
              href={activeProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#A8B2BA]/35 bg-transparent px-5 py-2.5 font-space text-xs font-medium text-[#F5F5F5] transition duration-300 hover:border-[#00D9FF] hover:shadow-[0_0_18px_rgba(0,217,255,0.22)]"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
              </svg>
              GitHub
            </a>

            <button
              type="button"
              onClick={() => onNavigate('case-study', activeProject.id, activeProject.shortTitle)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/75 bg-[rgba(10,25,35,0.65)] px-5 py-2.5 font-space text-xs font-semibold text-[#FFCA55] backdrop-blur-md transition duration-300 hover:bg-[#D4AF37]/15 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              Case Study
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
