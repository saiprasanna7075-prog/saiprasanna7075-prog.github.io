import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { EnrichedProject, RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';
import { ProjectShowcaseSection } from '../components/showcase/ProjectShowcaseSection';

interface HomePageProps {
  projects: EnrichedProject[];
  reducedMotion: boolean;
  webglSupported: boolean;
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
  onShowcaseVisibilityChange?: (visible: boolean) => void;
}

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
      {/* 1. Clean Editorial Hero with Real GitHub Profile Portrait Projection (Preserved) */}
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
                onClick={scrollToShowcase}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 font-mono-tech text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
              >
                View 3D Showcase <ArrowDown className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('work', undefined, 'Work')}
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

      {/* 2. Redesigned Cinematic Full-Screen 3D Project Showcase (#030B10) */}
      <ProjectShowcaseSection
        projects={projects}
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        reducedMotion={reducedMotion}
        webglSupported={webglSupported}
        onNavigate={onNavigate}
        sectionRef={showcaseRef}
      />

      {/* 3. About Bridge (Preserved) */}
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
