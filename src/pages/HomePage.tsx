import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Box, Cpu, Eye, Layers, Sparkles } from 'lucide-react';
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
  { icon: Cpu, label: 'Applied AI & ML', detail: 'XGBoost, PyTorch & SHAP' },
  { icon: Box, label: '3D Digital Twins', detail: 'Three.js, WebGL & Blender' },
  { icon: Eye, label: 'Computer Vision', detail: 'YOLOv8, ByteTrack & MediaPipe' },
  { icon: Layers, label: 'Full-Stack Systems', detail: 'Next.js, FastAPI & Postgres' }
];

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  reducedMotion,
  webglSupported,
  onNavigate,
  onShowcaseVisibilityChange
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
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

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. Luxury Editorial Hero — Espresso Charcoal, Champagne Gold & Flowing Wave Ribbons */}
      <section className="relative overflow-hidden pt-28 pb-10 md:pt-32 md:pb-14">
        {/* Ambient Candlelit Champagne Glow + Flowing Bezier Wave Ribbons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[520px] w-[620px] rounded-full opacity-25 blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(201, 166, 107, 0.55), transparent 70%)' }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 420"
          className={`pointer-events-none absolute inset-x-0 bottom-12 h-64 w-full opacity-35 ${
            reducedMotion ? '' : 'animate-ribbon'
          }`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="hero-wave-gold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
              <stop offset="35%" stopColor="var(--accent)" stopOpacity="0.85" />
              <stop offset="70%" stopColor="var(--accent-2)" stopOpacity="0.7" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M -60 250 Q 320 140 720 260 T 1500 200"
            fill="none"
            stroke="url(#hero-wave-gold)"
            strokeWidth="1.5"
          />
          <path
            d="M -60 295 Q 380 355 780 220 T 1500 275"
            fill="none"
            stroke="url(#hero-wave-gold)"
            strokeWidth="1"
            strokeOpacity="0.55"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-3xl border border-hairline bg-[var(--surface)]/92 p-7 shadow-2xl backdrop-blur-md md:p-10 traditional-motif">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)] uppercase">
                <Sparkles className="h-3 w-3" />
                {PROFILE_CONFIG.roleEyebrow}
              </div>

              <h1 className="mt-5 font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
                Sai Prasanna{' '}
                <span className="italic bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] bg-clip-text text-transparent">
                  Anjaneyulu
                </span>
              </h1>

              <p className="mt-4 text-base md:text-lg text-[var(--ink-soft)] leading-relaxed">
                {PROFILE_CONFIG.identity}.{' '}
                <span className="text-[var(--ink)] font-medium">{PROFILE_CONFIG.tagline}</span>
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToShowcase}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c9a66b] via-[#e8cc93] to-[#c9a66b] px-6 py-3 font-mono-tech text-xs font-bold tracking-wide text-[#0b0a09] shadow-[0_0_24px_rgba(201,166,107,0.32)] transition hover:scale-[1.02] cursor-pointer"
                >
                  Enter PROJECTVERSE <ArrowDown className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('work', undefined, 'Work')}
                  className="rounded-full border border-[var(--accent)]/50 bg-[var(--bg)]/70 px-5 py-3 font-mono-tech text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/12 cursor-pointer"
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
                className="group relative w-full max-w-sm overflow-hidden rounded-3xl border border-[var(--accent)]/55 bg-[var(--surface)] p-3 shadow-[0_20px_60px_rgba(0,0,0,0.55)] transition-transform duration-500 hover:-translate-y-1 cursor-pointer"
              >
                <div className="pointer-events-none absolute top-2.5 left-2.5 h-5 w-5 border-t border-l border-[var(--accent)] rounded-tl-lg z-10" />
                <div className="pointer-events-none absolute top-2.5 right-2.5 h-5 w-5 border-t border-r border-[var(--accent)] rounded-tr-lg z-10" />
                <div className="pointer-events-none absolute bottom-2.5 left-2.5 h-5 w-5 border-b border-l border-[var(--accent)] rounded-bl-lg z-10" />
                <div className="pointer-events-none absolute bottom-2.5 right-2.5 h-5 w-5 border-b border-r border-[var(--accent)] rounded-br-lg z-10" />

                <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
                  <img
                    src="/images/github-avatar.png"
                    alt="Sai Prasanna Anjaneyulu"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/90 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                    <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#e8cc93] uppercase">
                      PROFILE PROJECTION · AMRITA
                    </div>
                    <div className="mt-1 font-display text-xl font-semibold text-[#f5f0e6]">
                      {PROFILE_CONFIG.fullName}
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 4-Column Luxury Pillar Strip (Echoing La Tavola Hero Bottom Strip) */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-hairline pt-6 sm:grid-cols-4">
            {HERO_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--surface)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-space text-xs font-semibold text-[var(--ink)]">{item.label}</div>
                    <div className="text-[11px] text-[var(--ink-soft)]">{item.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. PROJECTVERSE — Floating Island Universe Showcase (Preserved) */}
      <ProjectverseSection
        projects={projects}
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        reducedMotion={reducedMotion}
        webglSupported={webglSupported}
        onNavigate={onNavigate}
        sectionRef={showcaseRef}
      />

      {/* 3. "Crafted with Passion" Editorial About Bridge */}
      <section className="relative mx-auto max-w-7xl px-6 py-16 md:px-10">
        <div className="relative overflow-hidden grid grid-cols-1 items-center gap-8 rounded-3xl border border-hairline bg-[var(--surface)] p-7 shadow-2xl md:grid-cols-12 md:p-10 traditional-motif">
          {/* Kinetic echoing ghost watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 top-4 font-display text-6xl italic font-bold text-[var(--accent)]/[0.06] md:text-8xl select-none"
          >
            Crafted with Passion
          </div>

          <div className="relative z-10 md:col-span-4 overflow-hidden rounded-2xl border border-[var(--accent)]/45 aspect-square">
            <img
              src="/images/github-avatar.png"
              alt="Sai Prasanna Anjaneyulu"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="relative z-10 md:col-span-8">
            <div className="font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent)] uppercase">
              CRAFTED WITH PASSION · ABOUT &amp; CREDENTIALS
            </div>
            <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold text-[var(--ink)]">
              Where timeless craft meets <span className="italic text-[var(--accent)]">modern AI</span>.
            </h2>
            <p className="mt-3 text-sm md:text-base leading-relaxed text-[var(--ink-soft)]">
              {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Explore my complete technical
              toolkit, milestones, and live GitHub shipping log.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about', undefined, 'About')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c9a66b] to-[#e8cc93] px-5 py-2.5 font-mono-tech text-xs font-bold text-[#0b0a09] cursor-pointer"
              >
                Open About Page <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact', undefined, 'Contact')}
                className="rounded-full border border-[var(--accent)]/60 px-5 py-2.5 font-mono-tech text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10 cursor-pointer"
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
