import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EnrichedProject, SectionId, SkillPlanetConfig } from '../../types/portfolio';
import { QualityProfile } from '../../utils/quality';
import { PALETTE } from '../three/Materials';
import { StudioEnvironment } from '../three/StudioEnvironment';
import { CameraRig } from '../three/CameraRig';
import { PostEffects } from '../three/PostEffects';
import { WelcomeScene } from './WelcomeScene';
import { ExhibitionHall } from './ExhibitionHall';
import { AboutScene } from './AboutScene';
import { SkillsGalaxy } from './SkillsGalaxy';
import { ContactScene } from './ContactScene';

interface UniverseCanvasProps {
  section: SectionId;
  quality: QualityProfile;
  reducedMotion: boolean;
  portalOpening: boolean;
  projects: EnrichedProject[];
  selectedProject: EnrichedProject | null;
  onSelectProject: (project: EnrichedProject) => void;
  selectedSkill: SkillPlanetConfig | null;
  onSelectSkill: (skill: SkillPlanetConfig) => void;
}

export const UniverseCanvas: React.FC<UniverseCanvasProps> = ({
  section,
  quality,
  reducedMotion,
  portalOpening,
  projects,
  selectedProject,
  onSelectProject,
  selectedSkill,
  onSelectSkill
}) => {
  return (
    <Canvas
      dpr={quality.dpr}
      shadows={quality.shadows}
      camera={{ position: [0, 1.2, 16.5], fov: 48, near: 0.1, far: 180 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false
      }}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%' }}
    >
      <color attach="background" args={[PALETTE.obsidian]} />
      <fog attach="fog" args={[PALETTE.obsidian, 24, 78]} />

      {/* Cinematic Lighting */}
      <ambientLight intensity={0.55} color="#cbd5e1" />
      <directionalLight
        position={[14, 22, 12]}
        intensity={1.8}
        color="#f5f5f7"
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowSize}
        shadow-mapSize-height={quality.shadowSize}
      />
      <pointLight position={[-12, 8, -10]} intensity={25} color={PALETTE.purple} distance={48} />
      <pointLight position={[12, 8, 10]} intensity={25} color={PALETTE.cyan} distance={48} />
      <pointLight position={[0, 10, 0]} intensity={14} color={PALETTE.gold} distance={36} />

      {/* Safe Procedural Studio Reflections */}
      <StudioEnvironment />

      {/* Deep Space Starfield */}
      <Stars
        radius={65}
        depth={40}
        count={quality.starCount}
        factor={3.6}
        saturation={0.2}
        fade
        speed={reducedMotion ? 0 : 0.6}
      />

      <CameraRig
        section={section}
        selectedProject={selectedProject}
        portalTransitioning={portalOpening}
        reducedMotion={reducedMotion}
      />

      {section === 'welcome' && (
        <WelcomeScene
          quality={quality}
          portalOpening={portalOpening}
          reducedMotion={reducedMotion}
        />
      )}

      {section === 'exhibition' && (
        <ExhibitionHall
          projects={projects}
          selectedProject={selectedProject}
          onSelectProject={onSelectProject}
          quality={quality}
          reducedMotion={reducedMotion}
        />
      )}

      {section === 'about' && <AboutScene reducedMotion={reducedMotion} />}

      {section === 'skills' && (
        <SkillsGalaxy
          selectedSkill={selectedSkill}
          onSelectSkill={onSelectSkill}
          reducedMotion={reducedMotion}
        />
      )}

      {section === 'contact' && <ContactScene reducedMotion={reducedMotion} />}

      <PostEffects quality={quality} />
    </Canvas>
  );
};
