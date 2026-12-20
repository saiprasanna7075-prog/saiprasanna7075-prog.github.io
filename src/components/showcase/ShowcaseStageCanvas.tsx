import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { ApprovedRepoSlug } from '../../types/portfolio';
import { isLikelyLowEndDevice } from '../../utils/quality';
import { StudioEnvironment } from '../three/StudioEnvironment';
import { AgriShieldWorld, NeuroMLWorld } from './worlds/AgriAndNeuralWorlds';
import { FallDetectionWorld, PredictiveMaintWorld } from './worlds/VisionAndIndustrialWorlds';
import { AuditorWorld, HostelWorld } from './worlds/SystemsAndAuditorWorlds';
import { CareBridgeWorld, MediConnectWorld } from './worlds/HealthWorlds';

interface ShowcaseStageCanvasProps {
  activeSlug: ApprovedRepoSlug;
  reducedMotion: boolean;
}

const WORLD_CAMERA: Record<ApprovedRepoSlug, { pos: [number, number, number]; target: [number, number, number] }> = {
  'agrishield-ai': { pos: [0.3, 2.35, 6.4], target: [0.1, 0.55, 0] },
  'neuroml-studio': { pos: [0.2, 1.85, 6.1], target: [0.1, 0.75, 0] },
  'fall-detection': { pos: [0.15, 1.65, 5.7], target: [0.1, 0.55, 0] },
  'smart-predictive-maintenance-ai': { pos: [0.35, 1.95, 5.9], target: [0.1, 0.55, 0] },
  'hostel-management-system': { pos: [0.4, 2.0, 6.2], target: [0.1, 0.65, 0] },
  'ai-answer-auditor': { pos: [0.1, 1.7, 5.8], target: [0.1, 0.7, 0] },
  'carebridge-ai': { pos: [0.15, 1.75, 5.9], target: [0.1, 0.75, 0] },
  mediconnect: { pos: [0.2, 1.75, 5.9], target: [0.1, 0.75, 0] }
};

const SceneRig: React.FC<ShowcaseStageCanvasProps> = ({ activeSlug, reducedMotion }) => {
  const stageGroupRef = useRef<THREE.Group | null>(null);
  const { camera, pointer, size } = useThree();
  const basePos = useRef(new THREE.Vector3(0.3, 2.35, 6.4));

  // Responsive field-of-view / zoom distance so all HoloPanel3D cards fit cleanly on narrow portrait & desktop screens
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const isNarrow = size.width / Math.max(size.height, 1) < 1.05;
    cam.fov = isNarrow ? 58 : 48;
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Smooth GSAP camera + world entrance transition when switching projects
  useEffect(() => {
    const cfg = WORLD_CAMERA[activeSlug];
    const isNarrow = size.width / Math.max(size.height, 1) < 1.05;
    const zScale = isNarrow ? 1.28 : 1.18;
    gsap.killTweensOf(basePos.current);
    gsap.to(basePos.current, {
      x: cfg.pos[0],
      y: cfg.pos[1],
      z: cfg.pos[2] * zScale,
      duration: reducedMotion ? 0.05 : 1.05,
      ease: 'power3.out'
    });

    if (stageGroupRef.current && !reducedMotion) {
      gsap.killTweensOf(stageGroupRef.current.scale);
      gsap.killTweensOf(stageGroupRef.current.position);
      stageGroupRef.current.scale.set(0.91, 0.91, 0.91);
      stageGroupRef.current.position.y = -0.22;
      gsap.to(stageGroupRef.current.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.85,
        ease: 'power3.out'
      });
      gsap.to(stageGroupRef.current.position, {
        y: 0,
        duration: 0.85,
        ease: 'power3.out'
      });
    }
  }, [activeSlug, reducedMotion, size.width, size.height]);

  // Subtle mouse-controlled parallax + smooth camera tracking
  useFrame(() => {
    const px = reducedMotion ? 0 : pointer.x * 0.36;
    const py = reducedMotion ? 0 : pointer.y * 0.22;
    const targetX = basePos.current.x + px;
    const targetY = basePos.current.y + py;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.055);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.055);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, basePos.current.z, 0.055);

    if (stageGroupRef.current && !reducedMotion) {
      stageGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.y,
        pointer.x * 0.08,
        0.04
      );
    }
  });

  return (
    <>
      <StudioEnvironment />
      <ambientLight intensity={0.45} color="#a8b2ba" />
      <directionalLight position={[7, 10, 6]} intensity={1.7} color="#FFCA55" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-6, 4, -4]} intensity={0.85} color="#00D9FF" />

      {/* Subtle atmospheric stars & golden energy motes */}
      {!reducedMotion && (
        <Sparkles
          count={75}
          scale={[12, 6, 10]}
          position={[0, 1.5, -1]}
          size={1.8}
          speed={0.22}
          color="#FFCA55"
          opacity={0.48}
        />
      )}

      {/* Ground depth grid fading into #030B10 fog */}
      <mesh position={[0, -1.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#030B10" roughness={0.92} metalness={0.1} />
      </mesh>

      <group ref={stageGroupRef} key={activeSlug}>
        {activeSlug === 'agrishield-ai' && <AgriShieldWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'neuroml-studio' && <NeuroMLWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'fall-detection' && <FallDetectionWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'smart-predictive-maintenance-ai' && <PredictiveMaintWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'hostel-management-system' && <HostelWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'ai-answer-auditor' && <AuditorWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'carebridge-ai' && <CareBridgeWorld reducedMotion={reducedMotion} />}
        {activeSlug === 'mediconnect' && <MediConnectWorld reducedMotion={reducedMotion} />}
      </group>

      <OrbitControls
        target={[0.1, 0.65, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minAzimuthAngle={-0.65}
        maxAzimuthAngle={0.65}
        minPolarAngle={0.85}
        maxPolarAngle={1.48}
      />
    </>
  );
};

export const ShowcaseStageCanvas: React.FC<ShowcaseStageCanvasProps> = ({ activeSlug, reducedMotion }) => {
  const lowEnd = useMemo(() => isLikelyLowEndDevice(), []);
  const dpr: [number, number] = lowEnd || reducedMotion ? [1, 1.25] : [1, 2];

  return (
    <Canvas
      dpr={dpr}
      shadows={!lowEnd}
      camera={{ position: [0.3, 2.35, 6.4], fov: 42, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#030B10']} />
      <fog attach="fog" args={['#030B10', 8.5, 22]} />
      <SceneRig activeSlug={activeSlug} reducedMotion={reducedMotion} />
    </Canvas>
  );
};
