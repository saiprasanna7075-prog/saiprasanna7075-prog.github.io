import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { EnrichedProject, GitHubRepo, QualityLevel, SectionId, SkillPlanetConfig } from './types/portfolio';
import { VERIFIED_FALLBACK_REPOS, enrichProjectsWithGitHub, fetchGitHubRepos } from './services/github';
import { detectWebGLSupport, getQualityProfile, isLikelyLowEndDevice } from './utils/quality';
import { universeAudio } from './utils/audio';
import { SceneErrorBoundary } from './components/three/SceneErrorBoundary';
import { NavigationHUD } from './components/ui/NavigationHUD';
import { WelcomeOverlay } from './components/ui/WelcomeOverlay';
import { ProjectInspector } from './components/ui/ProjectInspector';
import { AboutOverlay } from './components/ui/AboutOverlay';
import { SkillsOverlay } from './components/ui/SkillsOverlay';
import { ContactOverlay } from './components/ui/ContactOverlay';
import { GitHubDrawer } from './components/ui/GitHubDrawer';

const UniverseCanvas = lazy(() =>
  import('./components/scenes/UniverseCanvas').then((m) => ({ default: m.UniverseCanvas }))
);
const Fallback2DView = lazy(() =>
  import('./components/ui/Fallback2DView').then((m) => ({ default: m.Fallback2DView }))
);

export function App() {
  const webglSupported = useMemo(() => detectWebGLSupport(), []);
  const prefersReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const [section, setSection] = useState<SectionId>('welcome');
  const [portalOpening, setPortalOpening] = useState(false);
  const [qualityLevel, setQualityLevel] = useState<QualityLevel>(() =>
    isLikelyLowEndDevice() ? 'medium' : 'high'
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(prefersReduced);
  const [is2DMode, setIs2DMode] = useState<boolean>(() => !webglSupported);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [approvedRepos, setApprovedRepos] = useState<GitHubRepo[]>(VERIFIED_FALLBACK_REPOS);
  const [allRepos, setAllRepos] = useState<GitHubRepo[]>(VERIFIED_FALLBACK_REPOS);
  const [repoSource, setRepoSource] = useState<'live' | 'cache' | 'fallback'>('fallback');
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [githubDrawerOpen, setGithubDrawerOpen] = useState(false);

  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillPlanetConfig | null>(null);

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

  const enrichedProjects = useMemo(() => enrichProjectsWithGitHub(approvedRepos), [approvedRepos]);
  const qualityProfile = useMemo(() => getQualityProfile(qualityLevel), [qualityLevel]);

  const handleNavigate = (next: SectionId) => {
    setPortalOpening(false);
    setSelectedProject(null);
    setSelectedSkill(null);
    setSection(next);
    universeAudio.playChime(523.25);
  };

  const handleEnterUniverse = () => {
    if (reducedMotion) {
      setSection('exhibition');
      return;
    }
    setPortalOpening(true);
    universeAudio.playChime(659.25);
    window.setTimeout(() => {
      setSection('exhibition');
      setPortalOpening(false);
    }, 1050);
  };

  const handleSelectProject = (proj: EnrichedProject) => {
    setSelectedProject(proj);
    universeAudio.playChime(587.33);
  };

  const handleToggleSound = () => {
    const active = universeAudio.toggle();
    setSoundEnabled(active);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050508] text-[#F5F5F7]">
      <NavigationHUD
        section={section}
        onNavigate={handleNavigate}
        quality={qualityLevel}
        onChangeQuality={setQualityLevel}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((v) => !v)}
        is2DMode={is2DMode}
        onToggle2DMode={() => {
          if (webglSupported) setIs2DMode((v) => !v);
        }}
        onOpenGitHubDrawer={() => setGithubDrawerOpen(true)}
        repoCount={enrichedProjects.length}
      />

      {is2DMode ? (
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center font-mono-tech text-xs text-[#00E5FF]">
              LOADING 2D INTERFACE...
            </div>
          }
        >
          <Fallback2DView
            projects={enrichedProjects}
            repos={approvedRepos}
            repoSource={repoSource}
            onSwitchTo3D={() => setIs2DMode(false)}
            webglSupported={webglSupported}
          />
        </Suspense>
      ) : (
        <>
          <SceneErrorBoundary onSwitchTo2D={() => setIs2DMode(true)}>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center font-mono-tech text-xs tracking-[0.25em] text-[#00E5FF]">
                  INITIALIZING 3D UNIVERSE...
                </div>
              }
            >
              <UniverseCanvas
                section={section}
                quality={qualityProfile}
                reducedMotion={reducedMotion}
                portalOpening={portalOpening}
                projects={enrichedProjects}
                selectedProject={selectedProject}
                onSelectProject={handleSelectProject}
                selectedSkill={selectedSkill}
                onSelectSkill={setSelectedSkill}
              />
            </Suspense>
          </SceneErrorBoundary>

          {section === 'welcome' && (
            <WelcomeOverlay
              portalOpening={portalOpening}
              onEnterUniverse={handleEnterUniverse}
              onExploreProjects={() => handleNavigate('exhibition')}
              onSkipIntro={() => handleNavigate('exhibition')}
            />
          )}

          {section === 'exhibition' && (
            <ProjectInspector
              projects={enrichedProjects}
              selectedProject={selectedProject}
              onSelectProject={handleSelectProject}
              onReturnToExhibition={() => setSelectedProject(null)}
            />
          )}

          {section === 'about' && <AboutOverlay />}

          {section === 'skills' && (
            <SkillsOverlay selectedSkill={selectedSkill} onSelectSkill={setSelectedSkill} />
          )}

          {section === 'contact' && <ContactOverlay />}
        </>
      )}

      <GitHubDrawer
        open={githubDrawerOpen}
        onClose={() => setGithubDrawerOpen(false)}
        repos={allRepos}
        source={repoSource}
        loading={loadingRepos}
        onRefresh={() => void loadRepos()}
      />
    </div>
  );
}

export default App;
