import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GitHubRepo, RouteView, ThemeMode } from './types/portfolio';
import { VERIFIED_FALLBACK_REPOS, enrichProjectsWithGitHub, fetchGitHubRepos } from './services/github';
import { detectWebGLSupport } from './utils/quality';
import { universeAudio } from './utils/audio';
import { EditorialHeader } from './components/editorial/EditorialHeader';
import { CustomCursor } from './components/ui/CustomCursor';
import { TransitionCurtain } from './components/ui/TransitionCurtain';
import { CommandPalette } from './components/ui/CommandPalette';
import { SaiBotWidget } from './components/ui/SaiBotWidget';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { AboutPage } from './pages/AboutPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { ContactPage } from './pages/ContactPage';

function parseHashRoute(): { route: RouteView; slug?: string } {
  if (typeof window === 'undefined') return { route: 'home' };
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === 'home') return { route: 'home' };
  if (hash === 'work') return { route: 'work' };
  if (hash === 'about') return { route: 'about' };
  if (hash === 'contact') return { route: 'contact' };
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
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [inShowcase, setInShowcase] = useState(false);

  const [approvedRepos, setApprovedRepos] = useState<GitHubRepo[]>(VERIFIED_FALLBACK_REPOS);
  const [allRepos, setAllRepos] = useState<GitHubRepo[]>(VERIFIED_FALLBACK_REPOS);
  const [repoSource, setRepoSource] = useState<'live' | 'cache' | 'fallback'>('fallback');
  const [loadingRepos, setLoadingRepos] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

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

  const enrichedProjects = useMemo(() => enrichProjectsWithGitHub(approvedRepos), [approvedRepos]);

  const navigate = useCallback(
    (nextRoute: RouteView, slug?: string, label?: string) => {
      const targetHash =
        nextRoute === 'home'
          ? '#/'
          : nextRoute === 'case-study' && slug
            ? `#/work/${slug}`
            : `#/${nextRoute}`;

      const prettyLabel =
        label ||
        (nextRoute === 'case-study' ? slug || 'Project' : nextRoute.charAt(0).toUpperCase() + nextRoute.slice(1));

      universeAudio.playChime(540);

      if (prefersReduced) {
        window.location.hash = targetHash;
        setRoute(nextRoute);
        setCaseSlug(slug);
        window.scrollTo({ top: 0 });
        return;
      }

      setCurtain({ visible: true, label: prettyLabel });
      window.setTimeout(() => {
        window.location.hash = targetHash;
        setRoute(nextRoute);
        setCaseSlug(slug);
        window.scrollTo({ top: 0 });
        window.setTimeout(() => {
          setCurtain({ visible: false, label: '' });
        }, 260);
      }, 280);
    },
    [prefersReduced]
  );

  const activeCaseProject = useMemo(
    () => enrichedProjects.find((p) => p.id === caseSlug) ?? enrichedProjects[0],
    [enrichedProjects, caseSlug]
  );

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <div className="grain-overlay" />
      <CustomCursor reducedMotion={prefersReduced} />
      <TransitionCurtain visible={curtain.visible} label={curtain.label} />

      <EditorialHeader
        route={route}
        inShowcase={route === 'home' && inShowcase}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(universeAudio.toggle())}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${route}-${caseSlug ?? ''}`}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === 'home' && (
              <HomePage
                projects={enrichedProjects}
                reducedMotion={prefersReduced}
                webglSupported={webglSupported}
                onNavigate={navigate}
                onShowcaseVisibilityChange={setInShowcase}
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

            {route === 'case-study' && activeCaseProject && (
              <CaseStudyPage
                project={activeCaseProject}
                projects={enrichedProjects}
                onNavigate={navigate}
              />
            )}

            {route === 'contact' && <ContactPage onNavigate={navigate} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <SaiBotWidget />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={enrichedProjects}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(universeAudio.toggle())}
      />
    </div>
  );
}

export default App;
