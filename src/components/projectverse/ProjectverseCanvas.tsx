import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { EnrichedProject } from '../../types/portfolio';
import { isLikelyLowEndDevice } from '../../utils/quality';
import { StudioEnvironment } from '../three/StudioEnvironment';
import {
  ISLAND_ASSET_MAP,
  loadProjectverseTexture,
  preloadAdjacentIslands
} from './islandTextures';

export interface IslandScreenSlot {
  x: number;
  y: number;
  z: number;
  scale: number;
}

/**
 * Curated staggered 3D cosmic slots in the right-65% showcase sky so every
 * background floating world sits cleanly separated in depth & elevation with
 * zero overlapping labels and never obscured behind the left 35% text column.
 */
export const BACKGROUND_ISLAND_SLOTS: IslandScreenSlot[] = [
  { x: -0.75, y: 2.15, z: -4.2, scale: 0.34 }, // Upper-left of stage
  { x: 4.35, y: 2.1, z: -4.4, scale: 0.33 },   // Upper-right of stage
  { x: -1.15, y: -1.25, z: -4.8, scale: 0.28 }, // Lower-left of stage
  { x: 4.65, y: -1.15, z: -4.6, scale: 0.30 }, // Lower-right of stage
  { x: 1.75, y: 2.95, z: -6.5, scale: 0.25 },  // Top zenith above active island
  { x: 0.45, y: -2.2, z: -6.2, scale: 0.24 },  // Lower-far left
  { x: 3.35, y: -2.15, z: -6.3, scale: 0.24 }  // Lower-far right
];

export const FOREGROUND_SLOT: IslandScreenSlot = {
  x: 1.55,
  y: -0.02,
  z: 1.45,
  scale: 1.0
};

export const MOBILE_FOREGROUND_SLOT: IslandScreenSlot = {
  x: 0.0,
  y: 0.05,
  z: 1.15,
  scale: 0.88
};

function useCachedIslandTexture(slug: string): THREE.CanvasTexture | null {
  const asset = ISLAND_ASSET_MAP[slug] ?? ISLAND_ASSET_MAP['agrishield-ai'];
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let active = true;
    void loadProjectverseTexture(asset.url, asset.mode).then((loaded) => {
      if (active && loaded) setTex(loaded);
    });
    return () => {
      active = false;
    };
  }, [asset.url, asset.mode]);

  return tex;
}

function useCosmicBackdropTexture(): THREE.CanvasTexture | null {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let active = true;
    void loadProjectverseTexture('/images/projectverse/backgrounds/cosmic-universe.jpg', 'raw').then(
      (loaded) => {
        if (active && loaded) setTex(loaded);
      }
    );
    return () => {
      active = false;
    };
  }, []);
  return tex;
}

interface FloatingIslandNodeProps {
  project: EnrichedProject;
  slot: IslandScreenSlot;
  isActive: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
  onHover?: (project: EnrichedProject | null) => void;
}

/**
 * Interactive 3D Floating Island combining the high-resolution cutout UE5 render
 * with real-time WebGL animations: GSAP foreground-to-orbit travel, gentle levitation,
 * rotating metallic gold orbital rings, cyan energy stream orb, waterfall mist,
 * animated 3D quad-rotor drone (AgriShield), and ECG pulse ribbon (CareBridge).
 */
const FloatingIslandNode: React.FC<FloatingIslandNodeProps> = ({
  project,
  slot,
  isActive,
  isMobile,
  reducedMotion,
  onSelect,
  onHover
}) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const floatRef = useRef<THREE.Group | null>(null);
  const goldRingARef = useRef<THREE.Mesh | null>(null);
  const goldRingBRef = useRef<THREE.Mesh | null>(null);
  const energyOrbRef = useRef<THREE.Mesh | null>(null);
  const droneRef = useRef<THREE.Group | null>(null);
  const rotorsRef = useRef<Array<THREE.Mesh | null>>([]);
  const [hovered, setHovered] = useState(false);

  const tex = useCachedIslandTexture(project.repoSlug);
  const { pointer } = useThree();

  // Compute physical aspect ratio from loaded CanvasTexture so islands never stretch
  const planeSize = useMemo<[number, number]>(() => {
    const img = tex?.image as HTMLCanvasElement | undefined;
    if (!img || !img.width || !img.height) return [4.3, 3.0];
    const ratio = img.width / img.height;
    const baseHeight = ratio > 1.35 ? 3.2 : 3.65;
    return [baseHeight * ratio, baseHeight];
  }, [tex]);

  // Smooth GSAP travel between background cosmic orbit and foreground focus
  useEffect(() => {
    if (!rootRef.current) return;
    const dur = reducedMotion ? 0.08 : 1.05;
    gsap.killTweensOf(rootRef.current.position);
    gsap.killTweensOf(rootRef.current.scale);

    const mobileScaleBoost = isMobile && isActive ? 0.86 : 1;
    const finalScale = slot.scale * (hovered && !isActive ? 1.14 : 1) * mobileScaleBoost;

    gsap.to(rootRef.current.position, {
      x: slot.x,
      y: slot.y,
      z: slot.z,
      duration: dur,
      ease: 'power3.out'
    });
    gsap.to(rootRef.current.scale, {
      x: finalScale,
      y: finalScale,
      z: finalScale,
      duration: dur,
      ease: 'power3.out'
    });
  }, [slot.x, slot.y, slot.z, slot.scale, hovered, isActive, isMobile, reducedMotion]);

  // Continuous environmental animations (levitation, orbital rings, drone, waterfall mist)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const phase = project.index * 1.17;

    if (floatRef.current && !reducedMotion) {
      floatRef.current.position.y = Math.sin(t * 1.05 + phase) * (isActive ? 0.095 : 0.06);
      if (isActive) {
        floatRef.current.rotation.y = THREE.MathUtils.lerp(
          floatRef.current.rotation.y,
          pointer.x * 0.09,
          0.05
        );
        floatRef.current.rotation.x = THREE.MathUtils.lerp(
          floatRef.current.rotation.x,
          -pointer.y * 0.05,
          0.05
        );
      } else {
        floatRef.current.rotation.y = Math.sin(t * 0.25 + phase) * 0.04;
      }
    }

    if (goldRingARef.current && !reducedMotion) {
      goldRingARef.current.rotation.z = t * (isActive ? 0.28 : 0.14);
    }
    if (goldRingBRef.current && !reducedMotion) {
      goldRingBRef.current.rotation.z = -t * (isActive ? 0.2 : 0.1);
    }
    if (energyOrbRef.current && !reducedMotion) {
      const ang = t * 1.45 + phase;
      energyOrbRef.current.position.set(Math.cos(ang) * 2.25, Math.sin(ang) * 0.42, Math.sin(ang) * 1.45);
    }

    if (droneRef.current && isActive && project.repoSlug === 'agrishield-ai' && !reducedMotion) {
      droneRef.current.position.x = Math.sin(t * 0.65) * 0.85;
      droneRef.current.position.y = 0.68 + Math.sin(t * 2.1) * 0.06;
      droneRef.current.position.z = 0.48 + Math.cos(t * 0.65) * 0.22;
      droneRef.current.rotation.z = -Math.cos(t * 0.65) * 0.1;
      rotorsRef.current.forEach((r, idx) => {
        if (r) r.rotation.y += (idx % 2 === 0 ? 1 : -1) * 0.7;
      });
    }
  });

  const showAgriDrone = isActive && project.repoSlug === 'agrishield-ai';
  const isHospitalFallback = project.repoSlug === 'hostel-management-system';

  return (
    <group
      ref={rootRef}
      position={[slot.x, slot.y, slot.z]}
      scale={slot.scale}
      onClick={(e) => {
        e.stopPropagation();
        if (!isActive) onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover?.(project);
        document.body.style.cursor = isActive ? 'grab' : 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        onHover?.(null);
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={floatRef}>
        {/* Photorealistic Cutout Floating Island Sprite Plane */}
        <mesh>
          <planeGeometry args={planeSize} />
          {tex ? (
            <meshBasicMaterial
              key={tex.uuid}
              map={tex}
              transparent
              alphaTest={0.02}
              toneMapped={false}
              opacity={isActive ? 1 : hovered ? 0.96 : 0.82}
            />
          ) : (
            <meshBasicMaterial color="#041525" transparent opacity={0.4} />
          )}
        </mesh>

        {/* Sculpted Floating Rock Island Underside for Hostel Twilight Diorama */}
        {isHospitalFallback && (
          <mesh position={[0, -0.92, -0.15]} rotation={[0, 0.4, 0]}>
            <coneGeometry args={[1.65, 1.35, 9]} />
            <meshStandardMaterial color="#1d2228" roughness={0.92} metalness={0.12} flatShading />
          </mesh>
        )}

        {/* Active Island True-3D Rotating Metallic Gold Orbital Rings */}
        {isActive && (
          <>
            <mesh ref={goldRingARef} rotation={[Math.PI * 0.42, 0.18, 0]}>
              <torusGeometry args={[2.22, 0.018, 12, 96]} />
              <meshStandardMaterial
                color="#D4AF37"
                emissive="#FFCA55"
                emissiveIntensity={0.62}
                metalness={0.92}
                roughness={0.18}
                transparent
                opacity={0.85}
              />
            </mesh>
            <mesh ref={goldRingBRef} rotation={[Math.PI * 0.47, -0.24, 0]}>
              <torusGeometry args={[2.46, 0.012, 10, 96]} />
              <meshBasicMaterial color="#00E5FF" transparent opacity={0.48} toneMapped={false} />
            </mesh>
            {/* Cyan Energy Orb Traveling Orbital Ring */}
            <mesh ref={energyOrbRef}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshBasicMaterial color="#00E5FF" toneMapped={false} />
            </mesh>

            {/* Continuous Waterfall Mist & Cosmic Glow Particles */}
            {!reducedMotion && (
              <Sparkles
                count={isMobile ? 22 : 44}
                scale={[4.2, 2.2, 1.4]}
                position={[0, -0.55, 0.2]}
                size={2.6}
                speed={0.45}
                color={project.repoSlug === 'agrishield-ai' ? '#00E5FF' : '#FFCA55'}
                opacity={0.65}
              />
            )}
          </>
        )}

        {/* Live Animated 3D Agricultural Drone & Scanning Cone over AgriShield Island */}
        {showAgriDrone && (
          <group ref={droneRef} position={[0.2, 0.68, 0.48]} scale={0.55}>
            <mesh>
              <boxGeometry args={[0.42, 0.12, 0.5]} />
              <meshStandardMaterial color="#0e222e" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.1, 0.08, 0.09, 14]} />
              <meshStandardMaterial color="#D4AF37" emissive="#FFCA55" emissiveIntensity={0.45} metalness={0.9} />
            </mesh>
            {[
              [-0.42, 0.06, -0.42],
              [0.42, 0.06, -0.42],
              [-0.42, 0.06, 0.42],
              [0.42, 0.06, 0.42]
            ].map(([rx, ry, rz], idx) => (
              <group key={idx}>
                <mesh position={[rx * 0.5, 0.02, rz * 0.5]} rotation={[0, Math.atan2(rx, rz), 0]}>
                  <boxGeometry args={[0.04, 0.03, 0.58]} />
                  <meshStandardMaterial color="#1a3240" metalness={0.85} />
                </mesh>
                <mesh
                  ref={(el) => {
                    rotorsRef.current[idx] = el;
                  }}
                  position={[rx, ry + 0.02, rz]}
                >
                  <boxGeometry args={[0.44, 0.012, 0.045]} />
                  <meshBasicMaterial color="#00E5FF" toneMapped={false} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, -0.78, 0]}>
              <cylinderGeometry args={[0.07, 0.56, 1.4, 24, 1, true]} />
              <meshBasicMaterial
                color="#00E5FF"
                transparent
                opacity={0.24}
                side={THREE.DoubleSide}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

interface ProjectverseSceneProps {
  projects: EnrichedProject[];
  activeIndex: number;
  isMobile: boolean;
  reducedMotion: boolean;
  onSelectIndex: (index: number) => void;
  onHoverIsland?: (project: EnrichedProject | null) => void;
}

const ProjectverseSceneInner: React.FC<ProjectverseSceneProps> = ({
  projects,
  activeIndex,
  isMobile,
  reducedMotion,
  onSelectIndex,
  onHoverIsland
}) => {
  const { camera, pointer, size } = useThree();
  const backdropRef = useRef<THREE.Mesh | null>(null);
  const cosmicTex = useCosmicBackdropTexture();

  // Preload adjacent islands cleanly when activeIndex changes
  useEffect(() => {
    const prevIdx = (activeIndex - 1 + projects.length) % projects.length;
    const nextIdx = (activeIndex + 1) % projects.length;
    preloadAdjacentIslands([
      projects[activeIndex]?.repoSlug,
      projects[prevIdx]?.repoSlug,
      projects[nextIdx]?.repoSlug
    ].filter(Boolean));
  }, [activeIndex, projects]);

  // Responsive camera adjustment
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    cam.fov = aspect < 0.95 ? 54 : 44;
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!reducedMotion) {
      const targetX = pointer.x * 0.42;
      const targetY = 0.28 + pointer.y * 0.24;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.045);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045);
      camera.lookAt(0.2, 0.08, 0);

      if (backdropRef.current) {
        backdropRef.current.position.x = -pointer.x * 0.22 + Math.sin(t * 0.08) * 0.12;
        backdropRef.current.position.y = 0.15 - pointer.y * 0.12;
      }
    }
  });

  // Order background islands into their non-overlapping cosmic slots
  const islandAssignments = useMemo(() => {
    let bgCursor = 0;
    return projects.map((proj, idx) => {
      if (idx === activeIndex) {
        return {
          project: proj,
          idx,
          isActive: true,
          slot: isMobile ? MOBILE_FOREGROUND_SLOT : FOREGROUND_SLOT
        };
      }
      const slot = BACKGROUND_ISLAND_SLOTS[bgCursor % BACKGROUND_ISLAND_SLOTS.length];
      const rank = bgCursor;
      bgCursor += 1;
      return { project: proj, idx, isActive: false, slot, rank };
    });
  }, [projects, activeIndex, isMobile]);

  const visibleAssignments = useMemo(() => {
    if (!isMobile) return islandAssignments;
    // On mobile, show foreground active island + up to 2 flanking background islands cleanly
    return islandAssignments.filter((item) => item.isActive || (item.rank ?? 99) < 2);
  }, [islandAssignments, isMobile]);

  return (
    <>
      <StudioEnvironment />
      <ambientLight intensity={0.75} color="#a8b4c4" />
      <directionalLight position={[6, 9, 6]} intensity={1.9} color="#FFCA55" />
      <directionalLight position={[-6, 3, -3]} intensity={1.1} color="#00E5FF" />

      {/* Cosmic Universe Outer Space + Cyan Planet + Misty Peaks Backdrop */}
      <mesh ref={backdropRef} position={[0, 0.15, -12.5]}>
        <planeGeometry args={[32, 18]} />
        {cosmicTex ? (
          <meshBasicMaterial key={cosmicTex.uuid} map={cosmicTex} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#041525" />
        )}
      </mesh>

      {/* Atmospheric Stars & Floating Cosmic Dust */}
      {!reducedMotion && (
        <Sparkles
          count={isMobile ? 45 : 95}
          scale={[18, 9, 10]}
          position={[0, 0.5, -3]}
          size={1.7}
          speed={0.18}
          color="#F5F7FA"
          opacity={0.45}
        />
      )}

      {visibleAssignments.map(({ project, idx, isActive, slot }) => (
        <FloatingIslandNode
          key={project.id}
          project={project}
          slot={slot}
          isActive={isActive}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onSelect={() => onSelectIndex(idx)}
          onHover={onHoverIsland}
        />
      ))}
    </>
  );
};

interface ProjectverseCanvasProps {
  projects: EnrichedProject[];
  activeIndex: number;
  isMobile: boolean;
  reducedMotion: boolean;
  onSelectIndex: (index: number) => void;
  onHoverIsland?: (project: EnrichedProject | null) => void;
}

export const ProjectverseCanvas: React.FC<ProjectverseCanvasProps> = (props) => {
  const lowEnd = useMemo(() => isLikelyLowEndDevice(), []);
  const dpr: [number, number] = lowEnd || props.reducedMotion || props.isMobile ? [1, 1.35] : [1, 2];

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0.28, 6.9], fov: 44, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#020810']} />
      <fog attach="fog" args={['#020810', 14, 28]} />
      <ProjectverseSceneInner {...props} />
    </Canvas>
  );
};
