import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Gamepad2, Navigation, Scan } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, RouteView, ThemeMode } from '../types/portfolio';
import { SceneErrorBoundary } from '../components/three/SceneErrorBoundary';
import type { DriveControlsInput, RoomControlMode } from '../components/three/IsometricRoomCanvas';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

const IsometricRoomCanvas = lazy(() =>
  import('../components/three/IsometricRoomCanvas').then((m) => ({
    default: m.IsometricRoomCanvas
  }))
);

interface HomePageProps {
  projects: EnrichedProject[];
  theme: ThemeMode;
  reducedMotion: boolean;
  webglSupported: boolean;
  driveMode: boolean;
  onDriveModeChange: (active: boolean) => void;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

const STOP_NAMES = [
  'The door',
  'The field drone',
  'The neural brain',
  'The pose pedestal',
  'The CNC rig',
  'The campus model',
  'The audit laptop',
  'CareBuddy display',
  'Health passport',
  'The drawers',
  'In the studio',
  'The way out'
];

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  theme,
  reducedMotion,
  webglSupported,
  driveMode,
  onDriveModeChange,
  onNavigate
}) => {
  const [activeStop, setActiveStop] = useState(0);
  const [hoveredRoomStop, setHoveredRoomStop] = useState<number | null>(null);
  const [openDrawerIdx, setOpenDrawerIdx] = useState<number | null>(null);
  const [webglFailed, setWebglFailed] = useState(!webglSupported);
  const [controlMode, setControlMode] = useState<RoomControlMode>('none');

  const stopRefs = useRef<Array<HTMLElement | null>>([]);
  const driveInputRef = useRef<DriveControlsInput>({
    forward: 0,
    turn: 0,
    ascend: 0,
    hopTrigger: 0,
    scanTrigger: 0
  });

  useEffect(() => {
    if (!driveMode && controlMode !== 'none') {
      setControlMode('none');
    }
  }, [driveMode, controlMode]);

  const setRoomControl = useCallback(
    (next: RoomControlMode) => {
      driveInputRef.current.forward = 0;
      driveInputRef.current.turn = 0;
      driveInputRef.current.ascend = 0;
      setControlMode(next);
      onDriveModeChange(next !== 'none');
    },
    [onDriveModeChange]
  );

  // Track which vertical stop is in viewport center so the 3D camera pans smoothly
  useEffect(() => {
    if (driveMode) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-stop');
            if (idxAttr !== null) {
              setActiveStop(Number(idxAttr));
            }
          }
        });
      },
      { threshold: 0.44 }
    );

    stopRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [driveMode, projects.length]);

  const scrollToStop = useCallback(
    (idx: number) => {
      const target = stopRefs.current[idx];
      if (!target) return;
      setActiveStop(idx);
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    },
    [reducedMotion]
  );

  // Pointer glare update for .glass cards
  const handleGlassPointer = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  const triggerHop = () => {
    driveInputRef.current.hopTrigger += 1;
  };

  const triggerScan = () => {
    driveInputRef.current.scanTrigger += 1;
  };

  return (
    <div className="relative min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* FIXED FULL-VIEWPORT 3D ISOMETRIC ROOM STAGE */}
      <div
        aria-label="Interactive 3D isometric workspace room"
        className={`fixed inset-0 z-0 transition-opacity duration-500 ${
          driveMode ? 'pointer-events-auto' : 'pointer-events-auto'
        }`}
      >
        {!webglFailed ? (
          <SceneErrorBoundary onSwitchTo2D={() => setWebglFailed(true)}>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center font-mono-tech text-xs tracking-[0.18em] text-[var(--soft)]">
                  Loading studio room...
                </div>
              }
            >
              <IsometricRoomCanvas
                activeStop={activeStop}
                openDrawerIdx={openDrawerIdx}
                theme={theme}
                driveMode={driveMode}
                controlMode={controlMode}
                driveInputRef={driveInputRef}
                reducedMotion={reducedMotion}
                onSelectStop={scrollToStop}
                onHoverStop={setHoveredRoomStop}
              />
            </Suspense>
          </SceneErrorBoundary>
        ) : (
          <div className="flex h-full w-full items-center justify-end p-10 opacity-40">
            <img
              src={projects[Math.max(0, Math.min(activeStop - 1, projects.length - 1))]?.previewImage}
              alt=""
              className="max-h-[65vh] max-w-xl rounded-3xl object-cover"
            />
          </div>
        )}
      </div>

      {/* RIGHT-EDGE TOUR PROGRESS TICKS RAIL */}
      {!driveMode && (
        <nav
          aria-label="Room tour stops"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex"
        >
          {STOP_NAMES.map((label, idx) => {
            const active = activeStop === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => scrollToStop(idx)}
                aria-label={`Jump to ${label}`}
                className="group relative flex items-center gap-3 py-0.5 cursor-pointer"
              >
                <span className="glass pointer-events-none rounded-full px-3 py-1 font-mono-tech text-[10.5px] text-[var(--ink)] opacity-0 transition group-hover:opacity-100 whitespace-nowrap">
                  {label}
                </span>
                <span
                  className={`block h-[2px] rounded-full transition-all duration-300 ${
                    active
                      ? 'w-7 bg-[var(--accent)]'
                      : 'w-3.5 bg-[var(--soft)]/45 group-hover:w-5 group-hover:bg-[var(--ink)]'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}

      {/* VERTICAL TOUR STOPS STREAM */}
      {!driveMode && (
        <div className="pointer-events-none relative z-10">
          {/* STOP 0 — HERO INTRO */}
          <section
            id="tour"
            data-stop={0}
            ref={(el) => {
              stopRefs.current[0] = el;
            }}
            className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-end px-5 pb-24 pt-24 md:justify-center md:px-14 md:pb-16"
          >
            <div className="pointer-events-auto max-w-[33rem]">
              <div className="hidden items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--soft)] uppercase md:flex">
                <span className="animate-dot-pulse h-2 w-2 rounded-full bg-[var(--accent)]" />
                {PROFILE_CONFIG.fullName}
              </div>

              <motion.h1
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 font-display text-[clamp(2.9rem,6.5vw,6.8rem)] font-normal leading-[0.94] tracking-[-0.038em] text-[var(--ink)]"
              >
                I fill this
                <br />
                room with
                <br />
                <em>things that work.</em>
              </motion.h1>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12 }}
                className="mt-5 max-w-[27.5rem] text-[15px] leading-relaxed text-[var(--soft)] sm:text-base"
              >
                AI &amp; Data Science student at Amrita. I build vision pipelines, 3D twins and
                learning systems, and measure what they do.
              </motion.p>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => scrollToStop(1)}
                  className="pill-btn"
                >
                  <span>Walk the room</span>
                  <span className="disc">
                    <ArrowDown className="h-4 w-4" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('work', undefined, 'Work')}
                  className="pill-btn quiet glass"
                >
                  <span>All work</span>
                  <span className="disc">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
              </motion.div>
            </div>

            {/* Bottom-left Nudge + Live 3D Object Hover Tag */}
            <div className="pointer-events-auto mt-10 hidden items-center gap-3 font-mono-tech text-[11.5px] text-[var(--soft)] md:inline-flex">
              <ArrowDown className="animate-bob h-3.5 w-3.5 text-[var(--accent)]" />
              {hoveredRoomStop !== null ? (
                <span className="glass rounded-full px-3 py-1 text-[var(--ink)]">
                  <span className="text-[var(--accent)] font-semibold">
                    {String(hoveredRoomStop).padStart(2, '0')}
                  </span>{' '}
                  · {STOP_NAMES[hoveredRoomStop]} — Click to focus
                </span>
              ) : (
                <span>Scroll, or click anything in the room</span>
              )}
            </div>
          </section>

          {/* STOPS 01..08 — PROJECT SHOWCASE GLASS CARDS */}
          {projects.map((proj, i) => {
            const stopNum = i + 1;
            return (
              <section
                key={proj.id}
                data-stop={stopNum}
                ref={(el) => {
                  stopRefs.current[stopNum] = el;
                }}
                className="mx-auto flex min-h-[115svh] max-w-[1440px] flex-col justify-end px-5 pb-24 md:justify-center md:px-14 md:pb-12"
              >
                <motion.article
                  initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.55 }}
                  onMouseMove={handleGlassPointer}
                  className="glass pointer-events-auto w-full max-w-[27rem] rounded-[1.9rem] p-7 sm:p-8"
                >
                  <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.14em] text-[var(--soft)] uppercase">
                    <span className="font-semibold text-[var(--accent)]">
                      {String(proj.index).padStart(2, '0')}
                    </span>
                    <span>{proj.roomObject}</span>
                  </div>

                  <h2 className="mt-2.5 font-display text-3xl font-normal tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                    {proj.title}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--soft)]">
                    {proj.roomSummary}
                  </p>

                  {/* 2-Column KPI Metric Summary */}
                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-4">
                    {proj.kpis.slice(0, 2).map((kpi) => (
                      <div key={kpi.label}>
                        <dt className="font-display text-xl italic text-[var(--accent)] sm:text-2xl">
                          {kpi.value}
                        </dt>
                        <dd className="mt-0.5 text-[11.5px] text-[var(--soft)]">{kpi.label}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => onNavigate('case-study', proj.id, proj.shortTitle)}
                      className="pill-btn"
                    >
                      <span>Open the project</span>
                      <span className="disc">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </button>
                  </div>
                </motion.article>
              </section>
            );
          })}

          {/* STOP 09 — THE DRAWERS (Toolkit Inside the Room) */}
          <section
            data-stop={9}
            ref={(el) => {
              stopRefs.current[9] = el;
            }}
            className="mx-auto flex min-h-[115svh] max-w-[1440px] flex-col justify-end px-5 pb-24 md:justify-center md:px-14 md:pb-12"
          >
            <article
              onMouseMove={handleGlassPointer}
              className="glass pointer-events-auto w-full max-w-[29rem] rounded-[1.9rem] p-7 sm:p-8"
            >
              <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.14em] text-[var(--soft)] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                THE DRAWERS
              </div>

              <h2 className="mt-2 font-display text-3xl font-normal tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                Everything inside
              </h2>

              <p className="mt-2 text-sm text-[var(--soft)]">
                Three tool drawers across {projects.length} verified repositories. Pull one open.
              </p>

              {/* Drawer Selector Pills */}
              <div className="mt-5 flex flex-wrap gap-2">
                {PROFILE_CONFIG.toolkit.map((col, idx) => {
                  const isOpen = openDrawerIdx === idx;
                  return (
                    <button
                      key={col.title}
                      type="button"
                      onClick={() => setOpenDrawerIdx(isOpen ? null : idx)}
                      className={`inline-flex items-baseline gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        isOpen
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'border-[var(--line)] bg-[var(--raise)]/65 text-[var(--ink)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <span>{col.title.split('&')[0].trim()}</span>
                      <sup className="font-mono-tech text-[10px] opacity-75">{col.items.length}</sup>
                    </button>
                  );
                })}
              </div>

              {/* Drawer Accordion List */}
              <AnimatePresence mode="wait">
                {openDrawerIdx !== null && PROFILE_CONFIG.toolkit[openDrawerIdx] && (
                  <motion.div
                    key={openDrawerIdx}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <ul className="mt-4 divide-y divide-[var(--line)] border-t border-[var(--line)] pt-2">
                      {PROFILE_CONFIG.toolkit[openDrawerIdx].items.map((item) => (
                        <li key={item.name} className="py-2.5">
                          <div className="text-xs font-semibold text-[var(--ink)]">{item.name}</div>
                          <div className="mt-0.5 text-[11.5px] text-[var(--soft)]">
                            {item.detail}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          </section>

          {/* STOP 10 — THE TROPHY / IN THE STUDIO */}
          <section
            data-stop={10}
            ref={(el) => {
              stopRefs.current[10] = el;
            }}
            className="mx-auto flex min-h-[115svh] max-w-[1440px] flex-col justify-end px-5 pb-24 md:justify-center md:px-14 md:pb-12"
          >
            <article
              onMouseMove={handleGlassPointer}
              className="glass pointer-events-auto w-full max-w-[28rem] rounded-[1.9rem] p-7 sm:p-8"
            >
              <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.14em] text-[var(--soft)] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                THE STUDIO
              </div>

              <h2 className="mt-2 font-display text-3xl font-normal tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                Off the bench
              </h2>

              <ul className="mt-5 space-y-4">
                <li>
                  <div className="text-sm font-semibold text-[var(--ink)]">
                    {PROFILE_CONFIG.institution}
                  </div>
                  <div className="text-xs leading-relaxed text-[var(--soft)]">
                    {PROFILE_CONFIG.degree}.
                  </div>
                </li>
                <li>
                  <div className="text-sm font-semibold text-[var(--ink)]">
                    {projects.length} Open-Source Systems
                  </div>
                  <div className="text-xs leading-relaxed text-[var(--soft)]">
                    Spanning precision agronomy, explainable ML, computer vision, healthcare cloud,
                    and full-stack platforms.
                  </div>
                </li>
                <li>
                  <div className="text-sm font-semibold text-[var(--ink)]">
                    Live Cloud Deployments
                  </div>
                  <div className="text-xs leading-relaxed text-[var(--soft)]">
                    Production web apps running on Vercel, Cloud Run, and GitHub Pages.
                  </div>
                </li>
              </ul>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('about', undefined, 'About')}
                  className="pill-btn"
                >
                  <span>More about me</span>
                  <span className="disc">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
            </article>
          </section>

          {/* STOP 11 — THAT'S THE ROOM (OUTRO) */}
          <section
            data-stop={11}
            ref={(el) => {
              stopRefs.current[11] = el;
            }}
            className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-end px-5 pb-24 md:justify-center md:px-14 md:pb-12"
          >
            <article
              onMouseMove={handleGlassPointer}
              className="glass pointer-events-auto w-full max-w-[28rem] rounded-[1.9rem] p-7 sm:p-8"
            >
              <h2 className="font-display text-4xl font-normal tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
                That&apos;s <em>the room.</em>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[var(--soft)]">
                Every model and interface here maps to a public repository on my GitHub. Want to
                build something together?
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('contact', undefined, 'Contact')}
                  className="pill-btn"
                >
                  <span>Say hello</span>
                  <span className="disc">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('work', undefined, 'Work')}
                  className="pill-btn quiet glass"
                >
                  <span>All work</span>
                  <span className="disc">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
            </article>
          </section>
        </div>
      )}

      {/* BOTTOM-RIGHT PERSISTENT "FLY THE DRONE" + "DRIVE THE ROBOT" PILLS */}
      {!driveMode && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 md:left-auto md:right-[10.5rem]">
          <button
            type="button"
            onClick={() => setRoomControl('drone')}
            className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:gap-2 sm:px-4 cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5 text-[#00e5ff]" />
            <span className="sm:hidden">Fly</span>
            <span className="hidden sm:inline">Fly the drone</span>
          </button>

          <button
            type="button"
            onClick={() => setRoomControl('rover')}
            className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:gap-2 sm:px-4 cursor-pointer"
          >
            <Gamepad2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="sm:hidden">Drive</span>
            <span className="hidden sm:inline">Drive the robot</span>
          </button>
        </div>
      )}

      {/* ACTIVE ROVER OR DRONE CONTROLS HUD BAR */}
      {driveMode && (
        <div className="fixed bottom-5 left-1/2 z-50 w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 px-2">
          <div className="glass flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-2 text-xs sm:gap-3">
            {controlMode === 'drone' ? (
              <>
                <span className="hidden items-center gap-1.5 text-[var(--soft)] md:inline-flex">
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    WASD
                  </kbd>
                  <span>fly ·</span>
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    Q/E
                  </kbd>
                  <span>altitude ·</span>
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    F
                  </kbd>
                  <span>scan</span>
                </span>

                {/* Touch/Click directional + altitude buttons */}
                <div className="flex items-center gap-1 sm:hidden">
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.turn = 1)}
                    onPointerUp={() => (driveInputRef.current.turn = 0)}
                    onPointerLeave={() => (driveInputRef.current.turn = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.forward = 1)}
                    onPointerUp={() => (driveInputRef.current.forward = 0)}
                    onPointerLeave={() => (driveInputRef.current.forward = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.forward = -1)}
                    onPointerUp={() => (driveInputRef.current.forward = 0)}
                    onPointerLeave={() => (driveInputRef.current.forward = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.turn = -1)}
                    onPointerUp={() => (driveInputRef.current.turn = 0)}
                    onPointerLeave={() => (driveInputRef.current.turn = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ▶
                  </button>
                </div>

                <button
                  type="button"
                  onPointerDown={() => (driveInputRef.current.ascend = 1)}
                  onPointerUp={() => (driveInputRef.current.ascend = 0)}
                  onPointerLeave={() => (driveInputRef.current.ascend = 0)}
                  className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1.5 font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Up ↑
                </button>

                <button
                  type="button"
                  onPointerDown={() => (driveInputRef.current.ascend = -1)}
                  onPointerUp={() => (driveInputRef.current.ascend = 0)}
                  onPointerLeave={() => (driveInputRef.current.ascend = 0)}
                  className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1.5 font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Down ↓
                </button>

                <button
                  type="button"
                  onClick={triggerScan}
                  className="inline-flex items-center gap-1 rounded-full border border-[#00e5ff]/55 bg-[#041525]/70 px-3 py-1.5 font-medium text-[#00e5ff] transition hover:bg-[#00e5ff]/15 cursor-pointer"
                >
                  <Scan className="h-3 w-3" />
                  Scan
                </button>

                <button
                  type="button"
                  onClick={() => setRoomControl('rover')}
                  className="hidden sm:inline-flex rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1.5 text-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Robot
                </button>
              </>
            ) : (
              <>
                <span className="hidden items-center gap-1.5 text-[var(--soft)] sm:inline-flex">
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    W
                  </kbd>
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    A
                  </kbd>
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    S
                  </kbd>
                  <kbd className="rounded border border-[var(--line)] bg-[var(--raise)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink)]">
                    D
                  </kbd>
                  <span>or arrows to drive</span>
                </span>

                {/* Touch/Click directional pad for mobile & convenience */}
                <div className="flex items-center gap-1 sm:hidden">
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.turn = 1)}
                    onPointerUp={() => (driveInputRef.current.turn = 0)}
                    onPointerLeave={() => (driveInputRef.current.turn = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.forward = 1)}
                    onPointerUp={() => (driveInputRef.current.forward = 0)}
                    onPointerLeave={() => (driveInputRef.current.forward = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.forward = -1)}
                    onPointerUp={() => (driveInputRef.current.forward = 0)}
                    onPointerLeave={() => (driveInputRef.current.forward = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => (driveInputRef.current.turn = -1)}
                    onPointerUp={() => (driveInputRef.current.turn = 0)}
                    onPointerLeave={() => (driveInputRef.current.turn = 0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech"
                  >
                    ▶
                  </button>
                </div>

                <button
                  type="button"
                  onClick={triggerHop}
                  className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3.5 py-1.5 font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Hop
                </button>

                <button
                  type="button"
                  onClick={() => setRoomControl('drone')}
                  className="hidden sm:inline-flex rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1.5 text-[var(--soft)] hover:text-[#00e5ff] cursor-pointer"
                >
                  Drone
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setRoomControl('none')}
              className="rounded-full bg-[var(--ink)] px-4 py-1.5 font-semibold text-[var(--paper)] transition hover:bg-[var(--accent)] hover:text-[var(--on-accent)] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* EDITORIAL FOOTER */}
      {!driveMode && <EditorialFooter onNavigate={onNavigate} />}
    </div>
  );
};
