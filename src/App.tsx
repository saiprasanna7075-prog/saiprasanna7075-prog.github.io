import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GitHubRepo, QualityLevel, RouteView, StudioEnvironment, ThemeMode } from './types/portfolio';
import {
  VERIFIED_FALLBACK_REPOS,
  enrichProjectsWithGitHub,
  fetchGitHubRepos
} from './services/github';
import { detectWebGLSupport, isLikelyLowEndDevice } from './utils/quality';
import { STUDIO_LOADING_STAGES } from './config/studio.config';
import { universeAudio } from './utils/audio';
import { EditorialHeader } from './components/editorial/EditorialHeader';
import { CustomCursor } from './components/ui/CustomCursor';
import { TransitionCurtain } from './components/ui/TransitionCurtain';
import { CommandPalette } from './components/ui/CommandPalette';
import { SaiBotWidget } from './components/ui/SaiBotWidget';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { AboutPage } from './pages/AboutPage';
import { NotesPage } from './pages/NotesPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { ContactPage } from './pages/ContactPage';
import { ResumePage } from './pages/ResumePage';

function parseHashRoute(): { route: RouteView; slug?: string } {
  if (typeof window === 'undefined') return { route: 'home' };
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === 'home') return { route: 'home' };
  if (hash === 'work') return { route: 'work' };
  if (hash === 'about') return { route: 'about' };
  if (hash === 'notes') return { route: 'notes' };
  if (hash === 'contact') return { route: 'contact' };
  if (hash === 'resume') return { route: 'resume' };
  if (hash.startsWith('work/')) {
    return { route: 'case-study', slug: hash.slice(5) };
  }
  return { route: 'home' };
}

export function App() {
  const webglSupported = useMemo(() => detectWebGLSupport(), []);
  const prefersReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [route, setRoute] = useState<RouteView>(initialRoute.route);
  const [caseSlug, setCaseSlug] = useState<string | undefined>(initialRoute.slug);
  const [curtain, setCurtain] = useState<{ visible: boolean; label: string }>({
    visible: false,
    label: ''
  });

  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [envMode, setEnvMode] = useState<StudioEnvironment>(() => {
    if (typeof window === 'undefined') return 'sunset';
    const saved = window.localStorage.getItem('sai_studio_env') as StudioEnvironment | null;
    return saved === 'morning' || saved === 'sunset' || saved === 'night' || saved === 'rain'
      ? saved
      : 'sunset';
  });
  const [qualityLevel, setQualityLevel] = useState<QualityLevel>(() =>
    isLikelyLowEndDevice() ? 'low' : 'high'
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [driveMode, setDriveMode] = useState(false);
  const [showLoader, setShowLoader] = useState(!prefersReduced);
  const [loaderStageIdx, setLoaderStageIdx] = useState(0);

  const [approvedRepos, setApprovedRepos] = useState<GitHubRepo[]>(VERIFIED_FALLBACK_REPOS);
  const [allRepos, setAllRepos] = useState<GitHubRepo[]>(VERIFIED_FALLBACK_REPOS);
  const [repoSource, setRepoSource] = useState<'live' | 'cache' | 'fallback'>('fallback');
  const [loadingRepos, setLoadingRepos] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('sai_studio_env', envMode);
    }
    universeAudio.setRainMode(envMode === 'rain');
  }, [envMode]);

  useEffect(() => {
    if (!showLoader) return;
    const stepTimer = window.setInterval(() => {
      setLoaderStageIdx((i) => Math.min(i + 1, STUDIO_LOADING_STAGES.length - 1));
    }, 150);
    const doneTimer = window.setTimeout(() => setShowLoader(false), 1100);
    return () => {
      window.clearInterval(stepTimer);
      window.clearTimeout(doneTimer);
    };
  }, [showLoader]);

  const loadRepos = useCallback(async () => {
    setLoadingRepos(true);
    const res = await fetchGitHubRepos();
    setApprovedRepos(res.approvedRepos);
    setAllRepos(res.allPublicRepos);
    setRepoSource(res.source);
    setLoadingRepos(false);
  }, []);

  useEffect(() => {
    void loadRepos();
  }, [loadRepos]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      setCaseSlug(parsed.slug);
      setDriveMode(false);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const enrichedProjects = useMemo(
    () => enrichProjectsWithGitHub(approvedRepos),
    [approvedRepos]
  );

  const navigate = useCallback(
    (nextRoute: RouteView, slug?: string, label?: string) => {
      if (nextRoute === route && slug === caseSlug) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const nextHash =
        nextRoute === 'home'
          ? '#/'
          : nextRoute === 'case-study' && slug
            ? `#/work/${slug}`
            : `#/${nextRoute}`;

      setDriveMode(false);

      if (prefersReduced) {
        window.location.hash = nextHash;
        setRoute(nextRoute);
        setCaseSlug(slug);
        window.scrollTo({ top: 0 });
        return;
      }

      setCurtain({ visible: true, label: label || nextRoute.toUpperCase() });
      window.setTimeout(() => {
        window.location.hash = nextHash;
        setRoute(nextRoute);
        setCaseSlug(slug);
        window.scrollTo({ top: 0 });
      }, 220);
      window.setTimeout(() => {
        setCurtain({ visible: false, label: '' });
      }, 540);
    },
    [route, caseSlug, prefersReduced]
  );

  const handleToggleTheme = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      if (e) {
        const x = `${Math.round((e.clientX / window.innerWidth) * 100)}%`;
        const y = `${Math.round((e.clientY / window.innerHeight) * 100)}%`;
        document.documentElement.style.setProperty('--tx', x);
        document.documentElement.style.setProperty('--ty', y);
      }

      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => void;
      };
      if (!prefersReduced && typeof docWithVT.startViewTransition === 'function') {
        docWithVT.startViewTransition(() => setTheme(nextTheme));
      } else {
        setTheme(nextTheme);
      }
    },
    [theme, prefersReduced]
  );

  const activeCaseProject = useMemo(() => {
    if (!caseSlug) return enrichedProjects[0];
    return enrichedProjects.find((p) => p.id === caseSlug) ?? enrichedProjects[0];
  }, [caseSlug, enrichedProjects]);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Subtle Film-Grain Texture */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Brief Isometric Room Preloader */}
      <AnimatePresence>
        {showLoader && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[var(--paper)] px-6 text-center text-[var(--ink)]"
          >
            <svg viewBox="0 0 120 120" className="h-24 w-24 stroke-[var(--accent)]" fill="none">
              <path
                d="M 60 18 L 102 42 L 102 82 L 60 106 L 18 82 L 18 42 Z M 18 42 L 60 66 L 102 42 M 60 66 L 60 106"
                strokeWidth="2"
                strokeDasharray="360"
                strokeDashoffset="360"
                style={{ animation: 'sketch-draw 0.85s ease forwards' }}
              />
            </svg>
            <div className="mt-4 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent)] uppercase">
              SAI PRASANNA ANJANEYULU
            </div>
            <div className="mt-1.5 font-display text-xl text-[var(--ink)]">
              Preparing the invention studio...
            </div>
            <div className="mt-2 font-mono-tech text-[11px] text-[var(--soft)]">
              {STUDIO_LOADING_STAGES[loaderStageIdx]}
            </div>
            <button
              type="button"
              onClick={() => setShowLoader(false)}
              className="mt-6 rounded-full border border-[var(--line)] px-4 py-1.5 font-mono-tech text-[10.5px] tracking-[0.12em] text-[var(--soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            >
              Skip Animation
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CustomCursor reducedMotion={prefersReduced} />
      <TransitionCurtain visible={curtain.visible} label={curtain.label} />

      <EditorialHeader
        route={route}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(universeAudio.toggle())}
        onOpenCommand={() => setCommandOpen(true)}
        hidden={route === 'home' && driveMode}
      />

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${route}-${caseSlug ?? ''}`}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            {route === 'home' && (
              <HomePage
                projects={enrichedProjects}
                theme={theme}
                envMode={envMode}
                onChangeEnvMode={setEnvMode}
                qualityLevel={qualityLevel}
                onChangeQualityLevel={setQualityLevel}
                reducedMotion={prefersReduced}
                webglSupported={webglSupported}
                driveMode={driveMode}
                onDriveModeChange={setDriveMode}
                onNavigate={navigate}
              />
            )}

            {route === 'work' && <WorkPage projects={enrichedProjects} onNavigate={navigate} />}

            {route === 'about' && (
              <AboutPage
                repos={allRepos}
                repoSource={repoSource}
                loadingRepos={loadingRepos}
                onRefreshRepos={() => void loadRepos()}
                onNavigate={navigate}
              />
            )}

            {route === 'notes' && <NotesPage onNavigate={navigate} />}

            {route === 'case-study' && activeCaseProject && (
              <CaseStudyPage
                project={activeCaseProject}
                projects={enrichedProjects}
                onNavigate={navigate}
              />
            )}

            {route === 'contact' && <ContactPage onNavigate={navigate} />}

            {route === 'resume' && (
              <ResumePage projects={enrichedProjects} onNavigate={navigate} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <SaiBotWidget
        hidden={route === 'home' && driveMode}
        onFocusRoomStop={(stopIdx) => {
          if (route !== 'home') {
            navigate('home', undefined, 'Room');
            window.setTimeout(() => {
              window.dispatchEvent(new CustomEvent('studio-focus-stop', { detail: stopIdx }));
            }, 340);
          } else {
            window.dispatchEvent(new CustomEvent('studio-focus-stop', { detail: stopIdx }));
          }
        }}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={enrichedProjects}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => handleToggleTheme()}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(universeAudio.toggle())}
      />
    </div>
  );
}

export default App;
