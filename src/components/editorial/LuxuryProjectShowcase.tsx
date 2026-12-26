import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Eye,
  FileText,
  Pause,
  Play,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { EnrichedProject, RouteView } from '../../types/portfolio';

interface LuxuryProjectShowcaseProps {
  projects: EnrichedProject[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  reducedMotion: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

const FEATURE_ICONS = [
  <Sparkles key="0" className="h-4 w-4 text-[#e8cc93]" />,
  <Cpu key="1" className="h-4 w-4 text-[#c9a66b]" />,
  <Activity key="2" className="h-4 w-4 text-[#e8cc93]" />,
  <ShieldCheck key="3" className="h-4 w-4 text-[#c9a66b]" />
];

const BOKEH_SPOTS = [
  { left: '8%', top: '18%', size: 'h-1.5 w-1.5', delay: '0s' },
  { left: '92%', top: '24%', size: 'h-2 w-2', delay: '1.1s' },
  { left: '44%', top: '86%', size: 'h-1.5 w-1.5', delay: '2.2s' },
  { left: '78%', top: '78%', size: 'h-2 w-2', delay: '0.6s' }
];

const AUTO_CYCLE_MS = 6500;

export const LuxuryProjectShowcase: React.FC<LuxuryProjectShowcaseProps> = ({
  projects,
  activeIndex,
  onSelectIndex,
  reducedMotion,
  onNavigate,
  sectionRef
}) => {
  const internalRef = useRef<HTMLElement | null>(null);
  const resolvedRef = sectionRef ?? internalRef;
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const [hoveredStage, setHoveredStage] = useState(false);

  const activeProject = projects[activeIndex] ?? projects[0];

  const selectWithDirection = useCallback(
    (nextIdx: number) => {
      if (nextIdx === activeIndex) return;
      const forwardDist = (nextIdx - activeIndex + projects.length) % projects.length;
      setDirection(forwardDist <= projects.length / 2 ? 1 : -1);
      onSelectIndex(nextIdx);
    },
    [activeIndex, projects.length, onSelectIndex]
  );

  const stepProject = useCallback(
    (delta: number) => {
      setDirection(delta >= 0 ? 1 : -1);
      onSelectIndex((activeIndex + delta + projects.length) % projects.length);
    },
    [activeIndex, projects.length, onSelectIndex]
  );

  // Optional smooth auto-cycle when enabled and not hovered
  useEffect(() => {
    if (!autoPlay || hoveredStage || reducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      onSelectIndex((activeIndex + 1) % projects.length);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, hoveredStage, reducedMotion, activeIndex, projects.length, onSelectIndex]);

  // Keyboard arrow navigation when showcase section is visible
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = resolvedRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.65 || rect.bottom < window.innerHeight * 0.25) return;

      if (e.key === 'ArrowRight') {
        stepProject(1);
      } else if (e.key === 'ArrowLeft') {
        stepProject(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resolvedRef, stepProject]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      stepProject(dx < 0 ? 1 : -1);
    }
  };

  if (!activeProject) return null;

  return (
    <section
      id="projects-showcase"
      ref={resolvedRef}
      onMouseEnter={() => setHoveredStage(true)}
      onMouseLeave={() => setHoveredStage(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden border-t border-[#c9a66b]/15 bg-[#0b0a09] py-20 text-[#f5f0e6] md:py-28"
    >
      {/* Ambient Dual Flowing Champagne-Gold Bezier Ribbons */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 460"
        className={`pointer-events-none absolute inset-x-0 top-1/2 h-[380px] w-full -translate-y-1/2 opacity-45 ${
          reducedMotion ? '' : 'animate-ribbon'
        }`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="spotlight-wave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#c9a66b" stopOpacity="0" />
            <stop offset="30%" stopColor="#e8cc93" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#c9a66b" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#c9a66b" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M -60 240 Q 340 90 760 230 T 1500 185"
          fill="none"
          stroke="url(#spotlight-wave)"
          strokeWidth="1.4"
        />
        <path
          d="M -60 285 Q 410 370 820 190 T 1500 270"
          fill="none"
          stroke="url(#spotlight-wave)"
          strokeWidth="1"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Drifting Bokeh Embers */}
      {BOKEH_SPOTS.map((spot, i) => (
        <div
          key={i}
          aria-hidden="true"
          style={{ left: spot.left, top: spot.top, animationDelay: spot.delay }}
          className={`pointer-events-none absolute rounded-full bg-[#e8cc93] ${spot.size} ${
            reducedMotion ? 'opacity-30' : 'animate-bokeh'
          }`}
        />
      ))}

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        {/* Section Heading & Live Playback Controls */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#c9a66b]/20 pb-8 md:flex-row md:items-end">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="font-mono-tech text-[11px] tracking-[0.26em] text-[#c9a66b] uppercase">
              PROJECT ARCHIVE · VERIFIED REPOSITORIES
            </div>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-tight text-[#f5f0e6] sm:text-5xl md:text-6xl">
              Selected <span className="italic text-[#e8cc93]">Exhibits</span>
            </h2>
          </motion.div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono-tech text-[11px] tracking-wider transition cursor-pointer ${
                autoPlay
                  ? 'border-[#e8cc93] bg-[#c9a66b]/18 text-[#e8cc93]'
                  : 'border-[#c9a66b]/35 bg-[#14110f]/80 text-[#a89f91] hover:border-[#c9a66b] hover:text-[#f5f0e6]'
              }`}
              aria-label={autoPlay ? 'Pause auto tour' : 'Start auto tour'}
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoPlay ? 'AUTO TOUR ON' : 'AUTO TOUR'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepProject(-1)}
                aria-label="Previous Showcase Project"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a66b]/45 bg-[#14110f]/85 text-[#e8cc93] transition hover:scale-105 hover:border-[#e8cc93] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepProject(1)}
                aria-label="Next Showcase Project"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a66b]/45 bg-[#14110f]/85 text-[#e8cc93] transition hover:scale-105 hover:border-[#e8cc93] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-Column Interactive Animated Spotlight */}
        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Editorial Typography + Staggered Feature Cards + CTAs */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs">
                  <span className="shrink-0 whitespace-nowrap rounded-full border border-[#c9a66b]/50 bg-[#14110f] px-3 py-0.5 font-semibold text-[#e8cc93]">
                    {String(activeProject.index).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>
                  <span className="tracking-[0.18em] text-[#c9a66b] uppercase">
                    {activeProject.domain}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-3xl font-medium tracking-tight text-[#f5f0e6] sm:text-4xl md:text-5xl">
                  {activeProject.title}
                </h3>

                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.06 }}
                  className="mt-4 border-l-2 border-[#c9a66b] pl-4 text-sm leading-relaxed text-[#a89f91]"
                >
                  {activeProject.description}
                </motion.p>

                {/* 4 Animated Feature Highlight Cards */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {activeProject.kpis.slice(0, 4).map((kpi, idx) => (
                    <motion.div
                      key={kpi.label}
                      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: reducedMotion ? 0 : 0.08 + idx * 0.055,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      whileHover={reducedMotion ? undefined : { y: -3 }}
                      className="group relative overflow-hidden rounded-xl border border-[#c9a66b]/22 bg-[#14110f]/80 p-3.5 transition-colors hover:border-[#e8cc93]/55"
                    >
                      <div className="flex items-center justify-between">
                        {FEATURE_ICONS[idx % FEATURE_ICONS.length]}
                        <span className="font-mono-tech text-[9.5px] text-[#a89f91]/60">
                          0{idx + 1}
                        </span>
                      </div>
                      <div className="mt-2 font-space text-xs font-semibold text-[#f5f0e6] sm:text-sm">
                        {kpi.value}
                      </div>
                      <div className="text-[11px] leading-snug text-[#a89f91]">{kpi.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Tech Stack Chips */}
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {activeProject.technologies.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#c9a66b]/20 bg-[#14110f]/60 px-2.5 py-1 font-mono-tech text-[10px] tracking-wide text-[#e8cc93]/85"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {activeProject.resolvedLiveUrl ? (
                    <a
                      href={activeProject.resolvedLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-5 py-2.5 font-space text-xs font-semibold tracking-wide text-[#0b0a09] shadow-[0_0_24px_rgba(201,166,107,0.34)] transition duration-300 hover:scale-[1.03]"
                    >
                      {!reducedMotion && (
                        <span
                          aria-hidden="true"
                          className="animate-shimmer-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                        />
                      )}
                      <Eye className="h-3.5 w-3.5" />
                      View Project
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('case-study', activeProject.id, activeProject.shortTitle)
                      }
                      className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-5 py-2.5 font-space text-xs font-semibold tracking-wide text-[#0b0a09] shadow-[0_0_24px_rgba(201,166,107,0.34)] transition duration-300 hover:scale-[1.03] cursor-pointer"
                    >
                      {!reducedMotion && (
                        <span
                          aria-hidden="true"
                          className="animate-shimmer-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                        />
                      )}
                      <Eye className="h-3.5 w-3.5" />
                      View Project
                    </button>
                  )}

                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#c9a66b]/35 bg-[#14110f]/75 px-5 py-2.5 font-space text-xs font-medium text-[#f5f0e6] transition hover:border-[#e8cc93] hover:text-[#e8cc93]"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                    </svg>
                    GitHub
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('case-study', activeProject.id, activeProject.shortTitle)
                    }
                    className="group inline-flex items-center gap-2 rounded-full border border-[#e8cc93]/40 bg-[#14110f]/75 px-5 py-2.5 font-space text-xs font-semibold text-[#e8cc93] transition hover:border-[#e8cc93] hover:bg-[#c9a66b]/15 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Case Study
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* RIGHT: Cinematic Flat 2D Photography Cinema Stage (Zero 3D) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-[#c9a66b]/35 bg-[#14110f] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={activeProject.id}
                    custom={direction}
                    initial={
                      reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, x: direction * 36, scale: 1.02 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      reducedMotion
                        ? undefined
                        : { opacity: 0, x: direction * -36, scale: 0.99 }
                    }
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={activeProject.previewImage}
                      alt={activeProject.title}
                      className={`h-full w-full object-cover ${
                        reducedMotion ? '' : 'animate-ken-burns'
                      }`}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Atmospheric vignette + subtle gold edge sweep */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(11,10,9,0.28) 0%, transparent 28%, transparent 62%, rgba(11,10,9,0.88) 100%)'
                  }}
                />
                {!reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="animate-shimmer-glint pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-[#e8cc93]/10 to-transparent"
                  />
                )}

                {/* Top Floating Frosted Badge */}
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full border border-[#c9a66b]/45 bg-[#0b0a09]/80 px-3 py-1 backdrop-blur-md sm:left-5 sm:top-5 sm:px-3.5 sm:py-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#e8cc93] animate-pulse" />
                  <span className="font-mono-tech text-[9.5px] tracking-[0.16em] text-[#e8cc93] uppercase sm:text-[10.5px]">
                    {String(activeProject.index).padStart(2, '0')} · {activeProject.statusLabel}
                  </span>
                </div>

                {/* Clean Bottom Caption Bar (Never overlaps badge or center photography) */}
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                  <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-mono-tech text-[9.5px] tracking-[0.18em] text-[#e8cc93] uppercase sm:text-[10px]">
                        {activeProject.roomObject}
                      </div>
                      <div className="mt-0.5 truncate font-space text-xs font-medium text-[#f5f0e6]/90 sm:text-sm">
                        {activeProject.roomSummary}
                      </div>
                    </div>
                  </div>

                  {autoPlay && !hoveredStage && !reducedMotion && (
                    <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-[#f5f0e6]/15">
                      <motion.div
                        key={`progress-${activeProject.id}`}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: AUTO_CYCLE_MS / 1000, ease: 'linear' }}
                        className="h-full bg-gradient-to-r from-[#c9a66b] to-[#e8cc93]"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Filmstrip Thumbnail Selector (01..08) */}
            <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
              {projects.map((proj, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => selectWithDirection(idx)}
                    aria-label={`Select Project ${String(proj.index).padStart(2, '0')} ${proj.shortTitle}`}
                    title={`${String(proj.index).padStart(2, '0')} · ${proj.title}`}
                    className={`group relative overflow-hidden rounded-xl border bg-[#14110f] text-left transition cursor-pointer ${
                      active
                        ? 'border-[#e8cc93] shadow-[0_0_20px_rgba(201,166,107,0.3)]'
                        : 'border-[#c9a66b]/20 opacity-65 hover:opacity-100 hover:border-[#c9a66b]/60'
                    }`}
                  >
                    <div className="relative aspect-[16/11] w-full overflow-hidden">
                      <img
                        src={proj.previewImage}
                        alt={proj.shortTitle}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/90 via-transparent to-transparent" />
                      <span className="absolute bottom-1 left-1.5 font-mono-tech text-[9.5px] font-semibold text-[#e8cc93]">
                        {String(proj.index).padStart(2, '0')}
                      </span>
                    </div>
                    {active && (
                      <motion.div
                        layoutId="luxury-showcase-indicator"
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        className="h-[2.5px] w-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
