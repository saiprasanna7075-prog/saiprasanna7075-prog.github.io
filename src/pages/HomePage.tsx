import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  Layers
} from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';
import { ProjectverseSection } from '../components/projectverse/ProjectverseSection';

interface HomePageProps {
  projects: EnrichedProject[];
  reducedMotion: boolean;
  webglSupported: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  onShowcaseVisibilityChange?: (visible: boolean) => void;
}

const HERO_PILLARS = [
  { icon: Cpu, label: 'Applied AI & ML' },
  { icon: Box, label: '3D Digital Twins' },
  { icon: Eye, label: 'Computer Vision' },
  { icon: Layers, label: 'Full-Stack Systems' }
];

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  reducedMotion,
  webglSupported,
  onNavigate,
  onShowcaseVisibilityChange
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [arcIndex, setArcIndex] = useState(0);
  const showcaseRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = showcaseRef.current;
    if (!el || !onShowcaseVisibilityChange) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        onShowcaseVisibilityChange(entry.isIntersecting);
      },
      { threshold: 0.32 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      onShowcaseVisibilityChange(false);
    };
  }, [onShowcaseVisibilityChange]);

  const scrollToShowcase = () => {
    showcaseRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  };

  const stepArc = (delta: number) => {
    setArcIndex((prev) => (prev + delta + projects.length) % projects.length);
  };

  const focusedArcProject = projects[arcIndex] ?? projects[0];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. FULL-BLEED UNBOXED LUXURY HERO (Replicating La Tavola Video Frame 1) */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0b0a09] pt-28 pb-6 text-[#f5f0e6]">
        {/* Atmospheric Full-Bleed Studio Photograph + Warm Espresso Scrim */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src="/images/ai-answer-auditor.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-55 brightness-90 saturate-75"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #0b0a09 0%, rgba(11,10,9,0.92) 34%, rgba(11,10,9,0.52) 64%, rgba(11,10,9,0.72) 100%)'
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,10,9,0.72) 0%, transparent 25%, transparent 72%, #0b0a09 100%)'
            }}
          />
          {/* Warm candlelit radial glow on right lamp/prism area */}
          <div
            className="absolute right-[12%] top-[24%] h-[380px] w-[380px] rounded-full opacity-35 blur-[110px]"
            style={{ background: 'radial-gradient(circle, rgba(201,166,107,0.6), transparent 70%)' }}
          />
        </div>

        {/* Floating Minimal Left Editorial Copy (No boxy container!) */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-7xl flex-col items-start px-6 py-12 md:px-10">
          {/* Thin champagne-gold dash + subtle circular portrait attribution */}
          <div className="flex items-center gap-3.5">
            <img
              src="/images/github-avatar.png"
              alt="Sai Prasanna Anjaneyulu"
              className="h-10 w-10 rounded-full border border-[#c9a66b]/70 object-cover shadow-md"
            />
            <span className="h-[1px] w-8 bg-[#c9a66b]" />
            <span className="font-mono-tech text-[10.5px] tracking-[0.22em] text-[#d4af7a] uppercase">
              AMRITA VISHWA VIDYAPEETHAM · AI &amp; DS
            </span>
          </div>

          <h1 className="mt-6 max-w-2xl font-display text-5xl font-medium leading-[1.02] tracking-[-0.025em] text-[#f5f0e6] sm:text-6xl md:text-7xl">
            Sai Prasanna
            <br />
            <span className="italic bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] bg-clip-text text-transparent">
              Anjaneyulu
            </span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#a89f91] sm:text-base">
            {PROFILE_CONFIG.identity}.{' '}
            <span className="text-[#f5f0e6]/90">{PROFILE_CONFIG.tagline}</span>
          </p>

          {/* Luxury Champagne-Gold Pill + Outlined Secondary Pill */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToShowcase}
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-7 py-3 font-space text-xs font-semibold tracking-wide text-[#0b0a09] shadow-[0_0_26px_rgba(201,166,107,0.38)] transition duration-300 hover:scale-[1.03] cursor-pointer"
            >
              View Portfolio <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('work', undefined, 'Work')}
              className="inline-flex items-center gap-2 rounded-full border border-[#f5f0e6]/30 bg-[#0b0a09]/55 px-6 py-3 font-space text-xs font-medium text-[#f5f0e6] backdrop-blur-sm transition hover:border-[#c9a66b] hover:text-[#e8cc93] cursor-pointer"
            >
              Explore Projects ({String(projects.length).padStart(2, '0')})
            </button>
          </div>
        </div>

        {/* Bottom 4-Column Minimal Feature Strip (Exact La Tavola Hero Footer Strip) */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-2 gap-6 border-t border-[#c9a66b]/20 pt-6 sm:grid-cols-4">
            {HERO_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex flex-col items-center text-center">
                  <Icon className="h-5 w-5 text-[#c9a66b]" strokeWidth={1.5} />
                  <span className="mt-2 font-display text-xs tracking-wide text-[#f5f0e6]/90 sm:text-sm">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. "CRAFTED WITH PASSION" 3D PERSPECTIVE ROTATING CARD ARC (Replicating Video Frame 2) */}
      <section className="relative overflow-hidden bg-[#0b0a09] py-20 text-[#f5f0e6] md:py-28">
        {/* Dual Flowing Glowing Champagne-Gold Wave Ribbons + Bokeh */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 420"
          className={`pointer-events-none absolute inset-x-0 top-1/2 h-[340px] w-full -translate-y-1/2 opacity-65 ${
            reducedMotion ? '' : 'animate-ribbon'
          }`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="crafted-wave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c9a66b" stopOpacity="0" />
              <stop offset="30%" stopColor="#e8cc93" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#c9a66b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#c9a66b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M -60 215 Q 280 90 680 235 T 1500 175"
            fill="none"
            stroke="url(#crafted-wave)"
            strokeWidth="1.6"
          />
          <path
            d="M -60 255 Q 340 330 740 165 T 1500 250"
            fill="none"
            stroke="url(#crafted-wave)"
            strokeWidth="1.1"
            strokeOpacity="0.6"
          />
        </svg>

        {/* Subtle golden bokeh specks */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-[18%] top-[28%] h-1.5 w-1.5 rounded-full bg-[#e8cc93] ${
            reducedMotion ? '' : 'animate-bokeh'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute right-[22%] top-[34%] h-2 w-2 rounded-full bg-[#c9a66b] ${
            reducedMotion ? '' : 'animate-bokeh'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-[35%] bottom-[22%] h-1.5 w-1.5 rounded-full bg-[#d4af7a] ${
            reducedMotion ? '' : 'animate-bokeh'
          }`}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <div className="relative text-center">
            <span
              aria-hidden="true"
              className="pointer-events-none select-none font-display text-5xl italic text-[#c9a66b]/[0.07] sm:text-7xl md:text-8xl"
            >
              Crafted with Passion
            </span>
            <h2 className="-mt-10 font-display text-3xl font-medium tracking-tight text-[#f5f0e6] sm:-mt-14 sm:text-5xl">
              Crafted with <span className="italic text-[#e8cc93]">Passion</span>
            </h2>
          </div>

          {/* 3D Perspective Rotating Arc Cards with Minimal < / > Chevrons */}
          <div className="relative mt-14 flex items-center justify-center">
            <button
              type="button"
              onClick={() => stepArc(-1)}
              aria-label="Previous Showcase Card"
              className="z-30 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c9a66b]/40 bg-[#0b0a09]/75 text-[#e8cc93] backdrop-blur-md transition hover:border-[#e8cc93] hover:scale-105 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              className="relative flex h-[340px] w-full max-w-4xl items-center justify-center overflow-visible sm:h-[380px]"
              style={{ perspective: '1200px' }}
            >
              {projects.map((proj, idx) => {
                // Shortest signed circular distance from arcIndex
                const n = projects.length;
                let offset = (idx - arcIndex + n) % n;
                if (offset > n / 2) offset -= n;
                const absOffset = Math.abs(offset);
                if (absOffset > 2) return null;

                const isCenter = offset === 0;
                const tx = offset * 175;
                const tz = -absOffset * 130;
                const ry = offset * -22;
                const sc = isCenter ? 1.05 : 1 - absOffset * 0.16;
                const op = isCenter ? 1 : absOffset === 1 ? 0.72 : 0.35;

                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      if (isCenter) {
                        onNavigate('case-study', proj.id, proj.shortTitle);
                      } else {
                        setArcIndex(idx);
                      }
                    }}
                    style={{
                      transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${sc})`,
                      opacity: op,
                      zIndex: 20 - absOffset * 5,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.55s ease'
                    }}
                    className={`group absolute h-[300px] w-[210px] overflow-hidden rounded-2xl border bg-[#14110f] shadow-2xl sm:h-[340px] sm:w-[240px] cursor-pointer ${
                      isCenter
                        ? 'border-[#e8cc93]/80 shadow-[0_20px_60px_rgba(201,166,107,0.22)]'
                        : 'border-[#c9a66b]/25 hidden sm:block'
                    }`}
                  >
                    <img
                      src={proj.previewImage}
                      alt={proj.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/95 via-[#0b0a09]/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                      <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#e8cc93]">
                        {String(proj.index).padStart(2, '0')} · {proj.statusLabel}
                      </div>
                      <div className="mt-1 font-display text-lg font-medium text-[#f5f0e6]">
                        {proj.shortTitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepArc(1)}
              aria-label="Next Showcase Card"
              className="z-30 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c9a66b]/40 bg-[#0b0a09]/75 text-[#e8cc93] backdrop-blur-md transition hover:border-[#e8cc93] hover:scale-105 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Active Card Caption & Actions */}
          {focusedArcProject && (
            <div className="mt-8 flex flex-col items-center text-center">
              <div className="font-space text-xs tracking-[0.18em] text-[#a89f91] uppercase">
                {focusedArcProject.domain}
              </div>
              <p className="mt-2 max-w-xl text-sm text-[#a89f91]">
                {focusedArcProject.roomSummary}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('case-study', focusedArcProject.id, focusedArcProject.shortTitle)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c9a66b] to-[#e8cc93] px-5 py-2 font-space text-xs font-semibold text-[#0b0a09] cursor-pointer"
                >
                  Open Case Study <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <a
                  href={focusedArcProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a66b]/45 px-5 py-2 font-space text-xs text-[#f5f0e6] hover:border-[#e8cc93]"
                >
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setActiveIndex(arcIndex);
                    scrollToShowcase();
                  }}
                  className="font-mono-tech text-xs text-[#00E5FF] hover:underline cursor-pointer"
                >
                  Launch in PROJECTVERSE ↓
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. KINETIC SERIF TYPOGRAPHY & FULL-BLEED STUDIO ATMOSPHERE (Replicating Video Frame 3) */}
      <section className="relative flex min-h-[540px] flex-col items-center justify-center overflow-hidden bg-[#0b0a09] px-6 py-24 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src="/images/hostel-management-system.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-35 brightness-75 saturate-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 75% at 50% 50%, rgba(11,10,9,0.52) 0%, #0b0a09 88%)'
            }}
          />
        </div>

        {/* Intersecting Glowing Dual Bezier Ribbons */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 300"
          className={`pointer-events-none absolute inset-x-0 top-1/2 h-52 w-full -translate-y-1/2 opacity-70 ${
            reducedMotion ? '' : 'animate-ribbon'
          }`}
          preserveAspectRatio="none"
        >
          <path
            d="M -60 175 Q 340 85 720 180 T 1500 135"
            fill="none"
            stroke="url(#crafted-wave)"
            strokeWidth="1.5"
          />
          <path
            d="M -60 135 Q 400 225 780 120 T 1500 185"
            fill="none"
            stroke="url(#crafted-wave)"
            strokeWidth="1"
            strokeOpacity="0.6"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-4xl">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none font-display text-4xl italic text-[#f5f0e6]/[0.08] sm:text-7xl"
          >
            Beyond the Code
          </div>
          <h2 className="-mt-6 font-display text-4xl font-medium tracking-tight text-[#f5f0e6] sm:-mt-9 sm:text-6xl">
            Creating <span className="italic text-[#e8cc93]">Digital Worlds</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#a89f91] sm:text-base">
            {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Explore interactive 3D project
            worlds in PROJECTVERSE below, or inspect my technical credentials and shipping log.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={scrollToShowcase}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-7 py-3 font-space text-xs font-semibold text-[#0b0a09] shadow-[0_0_24px_rgba(201,166,107,0.35)] cursor-pointer"
            >
              Explore 3D PROJECTVERSE ↓
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about', undefined, 'About')}
              className="rounded-full border border-[#c9a66b]/55 px-6 py-3 font-space text-xs font-medium text-[#f5f0e6] transition hover:border-[#e8cc93] hover:text-[#e8cc93] cursor-pointer"
            >
              About &amp; Credentials →
            </button>
          </div>
        </div>
      </section>

      {/* 4. PROJECTVERSE — Interactive 8-Island 3D Universe (Preserved) */}
      <ProjectverseSection
        projects={projects}
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        reducedMotion={reducedMotion}
        webglSupported={webglSupported}
        onNavigate={onNavigate}
        sectionRef={showcaseRef}
      />

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
