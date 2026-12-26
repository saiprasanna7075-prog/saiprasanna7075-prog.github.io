import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Eye,
  Layers
} from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';
import { LuxuryProjectShowcase } from '../components/editorial/LuxuryProjectShowcase';

interface HomePageProps {
  projects: EnrichedProject[];
  reducedMotion: boolean;
  webglSupported?: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  onShowcaseVisibilityChange?: (visible: boolean) => void;
}

const HERO_PILLARS = [
  { icon: Cpu, label: 'Applied AI & ML' },
  { icon: Compass, label: 'Digital Twins & GIS' },
  { icon: Eye, label: 'Computer Vision' },
  { icon: Layers, label: 'Full-Stack Systems' }
];

const HERO_BOKEH = [
  { left: '62%', top: '20%', size: 'h-2 w-2', delay: '0s' },
  { left: '78%', top: '34%', size: 'h-1.5 w-1.5', delay: '0.9s' },
  { left: '54%', top: '68%', size: 'h-2 w-2', delay: '1.6s' },
  { left: '88%', top: '56%', size: 'h-1.5 w-1.5', delay: '2.3s' }
];

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  reducedMotion,
  onNavigate,
  onShowcaseVisibilityChange
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [arcIndex, setArcIndex] = useState(0);
  const [arcPaused, setArcPaused] = useState(false);
  const showcaseRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = showcaseRef.current;
    if (!el || !onShowcaseVisibilityChange) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        onShowcaseVisibilityChange(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      onShowcaseVisibilityChange(false);
    };
  }, [onShowcaseVisibilityChange]);

  // Smooth automatic gentle progression in "Crafted with Passion" when idle
  useEffect(() => {
    if (reducedMotion || arcPaused || projects.length <= 1) return;
    const timer = window.setInterval(() => {
      setArcIndex((prev) => (prev + 1) % projects.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [reducedMotion, arcPaused, projects.length]);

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
      {/* 1. FULL-BLEED UNBOXED LUXURY HERO WITH KEN BURNS + AMBIENT GOLD RIBBONS */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0b0a09] pt-28 pb-6 text-[#f5f0e6]">
        {/* Atmospheric Full-Bleed Studio Photograph + Slow Ken Burns Zoom + Scrim */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/ai-answer-auditor.jpg"
            alt=""
            className={`h-full w-full object-cover object-center opacity-55 brightness-90 saturate-75 ${
              reducedMotion ? '' : 'animate-ken-burns'
            }`}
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
          {/* Breathing candlelit glow */}
          <motion.div
            animate={reducedMotion ? undefined : { opacity: [0.28, 0.48, 0.28], scale: [1, 1.08, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-[12%] top-[24%] h-[380px] w-[380px] rounded-full blur-[110px]"
            style={{ background: 'radial-gradient(circle, rgba(201,166,107,0.6), transparent 70%)' }}
          />

          {/* Flowing Hero Gold Ribbons */}
          <svg
            viewBox="0 0 1440 420"
            className={`absolute inset-x-0 top-[28%] h-[320px] w-full opacity-40 ${
              reducedMotion ? '' : 'animate-ribbon'
            }`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="hero-wave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c9a66b" stopOpacity="0" />
                <stop offset="40%" stopColor="#e8cc93" stopOpacity="0.8" />
                <stop offset="75%" stopColor="#c9a66b" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#c9a66b" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M -60 210 Q 320 95 720 220 T 1500 175"
              fill="none"
              stroke="url(#hero-wave)"
              strokeWidth="1.3"
            />
            <path
              d="M -60 250 Q 380 320 790 155 T 1500 245"
              fill="none"
              stroke="url(#hero-wave)"
              strokeWidth="0.9"
              strokeOpacity="0.6"
            />
          </svg>

          {HERO_BOKEH.map((b, idx) => (
            <span
              key={idx}
              style={{ left: b.left, top: b.top, animationDelay: b.delay }}
              className={`absolute rounded-full bg-[#e8cc93] ${b.size} ${
                reducedMotion ? 'opacity-35' : 'animate-bokeh'
              }`}
            />
          ))}
        </div>

        {/* Floating Minimal Left Editorial Copy (Staggered Framer Motion Reveal) */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-7xl flex-col items-start px-6 py-12 md:px-10">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3.5"
          >
            <img
              src="/images/github-avatar.png"
              alt="Sai Prasanna Anjaneyulu"
              className={`h-10 w-10 rounded-full border border-[#c9a66b]/80 object-cover ${
                reducedMotion ? '' : 'animate-pulse-ring'
              }`}
            />
            <motion.span
              initial={reducedMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="h-[1px] w-8 origin-left bg-[#c9a66b]"
            />
            <span className="font-mono-tech text-[10.5px] tracking-[0.22em] text-[#d4af7a] uppercase">
              AMRITA VISHWA VIDYAPEETHAM · AI &amp; DS
            </span>
          </motion.div>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-2xl font-display text-5xl font-medium leading-[1.02] tracking-[-0.025em] text-[#f5f0e6] sm:text-6xl md:text-7xl"
          >
            Sai Prasanna
            <br />
            <span className="italic bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] bg-clip-text text-transparent">
              Anjaneyulu
            </span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-md text-sm leading-relaxed text-[#a89f91] sm:text-base"
          >
            {PROFILE_CONFIG.identity}.{' '}
            <span className="text-[#f5f0e6]/90">{PROFILE_CONFIG.tagline}</span>
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={scrollToShowcase}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-7 py-3 font-space text-xs font-semibold tracking-wide text-[#0b0a09] shadow-[0_0_26px_rgba(201,166,107,0.38)] transition duration-300 hover:scale-[1.03] cursor-pointer"
            >
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="animate-shimmer-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              )}
              View Portfolio{' '}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('work', undefined, 'Work')}
              className="inline-flex items-center gap-2 rounded-full border border-[#f5f0e6]/30 bg-[#0b0a09]/55 px-6 py-3 font-space text-xs font-medium text-[#f5f0e6] backdrop-blur-sm transition hover:border-[#c9a66b] hover:text-[#e8cc93] cursor-pointer"
            >
              Explore Projects ({String(projects.length).padStart(2, '0')})
            </button>
          </motion.div>
        </div>

        {/* Bottom 4-Column Staggered Feature Strip */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-2 gap-6 border-t border-[#c9a66b]/20 pt-6 sm:grid-cols-4">
            {HERO_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 + idx * 0.08 }}
                  whileHover={reducedMotion ? undefined : { y: -3 }}
                  className="flex flex-col items-center text-center"
                >
                  <Icon className="h-5 w-5 text-[#c9a66b]" strokeWidth={1.5} />
                  <span className="mt-2 font-display text-xs tracking-wide text-[#f5f0e6]/90 sm:text-sm">
                    {item.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LUXURY CONTINUOUS KINETIC GOLD TICKER */}
      <div className="overflow-hidden border-y border-[#c9a66b]/20 bg-[#14110f] py-3.5 text-[#f5f0e6]">
        <div className="animate-marquee font-mono-tech text-[11px] tracking-[0.28em] uppercase text-[#a89f91]">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="mx-6 whitespace-nowrap">
              APPLIED AI &amp; ML <span className="text-[#e8cc93]">✦</span> DIGITAL TWINS &amp; GIS{' '}
              <span className="text-[#e8cc93]">✦</span> COMPUTER VISION{' '}
              <span className="text-[#e8cc93]">✦</span> EXPLAINABLE SYSTEMS{' '}
              <span className="text-[#e8cc93]">✦</span> HEALTHCARE AI{' '}
              <span className="text-[#e8cc93]">✦</span> 08 VERIFIED REPOSITORIES
            </span>
          ))}
        </div>
      </div>

      {/* 2. "CRAFTED WITH PASSION" FLAT 2D SPRING SPOTLIGHT CAROUSEL (Zero 3D) */}
      <section
        onMouseEnter={() => setArcPaused(true)}
        onMouseLeave={() => setArcPaused(false)}
        className="relative overflow-hidden bg-[#0b0a09] py-20 text-[#f5f0e6] md:py-28"
      >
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
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative text-center"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none select-none font-display text-5xl italic text-[#c9a66b]/[0.07] sm:text-7xl md:text-8xl"
            >
              Crafted with Passion
            </span>
            <h2 className="-mt-10 font-display text-3xl font-medium tracking-tight text-[#f5f0e6] sm:-mt-14 sm:text-5xl">
              Crafted with <span className="italic text-[#e8cc93]">Passion</span>
            </h2>
          </motion.div>

          {/* Flat 2D Spring Sliding Cards (Zero perspective / rotateY) */}
          <div className="relative mt-14 flex items-center justify-center">
            <button
              type="button"
              onClick={() => stepArc(-1)}
              aria-label="Previous Showcase Card"
              className="z-30 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c9a66b]/40 bg-[#0b0a09]/75 text-[#e8cc93] backdrop-blur-md transition hover:border-[#e8cc93] hover:scale-105 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="relative flex h-[340px] w-full max-w-4xl items-center justify-center overflow-visible sm:h-[380px]">
              {projects.map((proj, idx) => {
                const n = projects.length;
                let offset = (idx - arcIndex + n) % n;
                if (offset > n / 2) offset -= n;
                const absOffset = Math.abs(offset);
                if (absOffset > 2) return null;

                const isCenter = offset === 0;
                const tx = offset * 185;
                const ty = absOffset * 14;
                const sc = isCenter ? 1.05 : 1 - absOffset * 0.14;
                const op = isCenter ? 1 : absOffset === 1 ? 0.78 : 0.38;

                return (
                  <motion.button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      if (isCenter) {
                        onNavigate('case-study', proj.id, proj.shortTitle);
                      } else {
                        setArcIndex(idx);
                      }
                    }}
                    animate={{
                      x: tx,
                      y: ty,
                      scale: sc,
                      opacity: op
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 220, damping: 26 }
                    }
                    style={{ zIndex: 20 - absOffset * 5 }}
                    className={`group absolute h-[300px] w-[210px] overflow-hidden rounded-2xl border bg-[#14110f] shadow-2xl sm:h-[340px] sm:w-[240px] cursor-pointer ${
                      isCenter
                        ? 'border-[#e8cc93]/85 shadow-[0_20px_60px_rgba(201,166,107,0.26)]'
                        : 'border-[#c9a66b]/25 hidden sm:block'
                    }`}
                  >
                    <img
                      src={proj.previewImage}
                      alt={proj.title}
                      className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
                        isCenter && !reducedMotion ? 'animate-ken-burns' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/95 via-[#0b0a09]/25 to-transparent" />
                    {isCenter && !reducedMotion && (
                      <div
                        aria-hidden="true"
                        className="animate-shimmer-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#e8cc93]/18 to-transparent"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                      <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#e8cc93]">
                        {String(proj.index).padStart(2, '0')} · {proj.statusLabel}
                      </div>
                      <div className="mt-1 font-display text-lg font-medium text-[#f5f0e6]">
                        {proj.shortTitle}
                      </div>
                    </div>
                  </motion.button>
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

          {/* Animated Active Card Caption & Actions */}
          {focusedArcProject && (
            <AnimatePresence mode="wait">
              <motion.div
                key={focusedArcProject.id}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-col items-center text-center"
              >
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c9a66b] to-[#e8cc93] px-5 py-2 font-space text-xs font-semibold text-[#0b0a09] transition hover:scale-[1.03] cursor-pointer"
                  >
                    Open Case Study <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={focusedArcProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a66b]/45 px-5 py-2 font-space text-xs text-[#f5f0e6] transition hover:border-[#e8cc93]"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIndex(arcIndex);
                      scrollToShowcase();
                    }}
                    className="font-mono-tech text-xs text-[#e8cc93] hover:underline cursor-pointer"
                  >
                    Inspect in Exhibits ↓
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* 3. KINETIC SERIF TYPOGRAPHY & FULL-BLEED STUDIO ATMOSPHERE */}
      <section className="relative flex min-h-[540px] flex-col items-center justify-center overflow-hidden bg-[#0b0a09] px-6 py-24 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/hostel-management-system.jpg"
            alt=""
            className={`h-full w-full object-cover object-center opacity-35 brightness-75 saturate-50 ${
              reducedMotion ? '' : 'animate-ken-burns'
            }`}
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

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto max-w-4xl"
        >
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
            {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Explore animated project
            exhibits below, or inspect my technical credentials and shipping log.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={scrollToShowcase}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-7 py-3 font-space text-xs font-semibold text-[#0b0a09] shadow-[0_0_24px_rgba(201,166,107,0.35)] transition hover:scale-[1.03] cursor-pointer"
            >
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="animate-shimmer-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              )}
              Explore Selected Exhibits ↓
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about', undefined, 'About')}
              className="rounded-full border border-[#c9a66b]/55 px-6 py-3 font-space text-xs font-medium text-[#f5f0e6] transition hover:border-[#e8cc93] hover:text-[#e8cc93] cursor-pointer"
            >
              About &amp; Credentials →
            </button>
          </div>
        </motion.div>
      </section>

      {/* 4. LUXURY 2D ANIMATED PROJECT EXHIBITS (Replaces 3D WebGL Floating Islands) */}
      <LuxuryProjectShowcase
        projects={projects}
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        reducedMotion={reducedMotion}
        onNavigate={onNavigate}
        sectionRef={showcaseRef}
      />

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
