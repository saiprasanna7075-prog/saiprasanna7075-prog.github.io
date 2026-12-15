import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Billboard, Float, OrbitControls, Sparkles, Text } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { EnrichedProject, ThemeMode } from '../../types/portfolio';
import { StudioEnvironment } from '../three/StudioEnvironment';
import { getMuseumFloorTexture, getSkyDomeTexture } from '../three/Materials';

function usePhotoTexture(url: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        // Fallback color renders smoothly if image fails
      }
    );
    return () => {
      active = false;
    };
  }, [url]);

  return texture;
}

interface RoomCameraRigProps {
  activeStage: number;
  projects: EnrichedProject[];
  reducedMotion: boolean;
}

const RoomCameraRig: React.FC<RoomCameraRigProps> = ({
  activeStage,
  projects,
  reducedMotion
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const targetVec = useRef(new THREE.Vector3(0, 1.6, -0.8));

  useEffect(() => {
    let destPos: [number, number, number] = [0, 3.25, 10.6];
    let destTarget: [number, number, number] = [0, 1.6, -0.8];

    if (activeStage >= 1 && activeStage <= projects.length) {
      const p = projects[activeStage - 1];
      destPos = p.roomCamera;
      destTarget = p.roomTarget;
    }

    const dur = reducedMotion ? 0.05 : 1.05;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(targetVec.current);

    gsap.to(camera.position, {
      x: destPos[0],
      y: destPos[1],
      z: destPos[2],
      duration: dur,
      ease: 'power3.out'
    });

    gsap.to(targetVec.current, {
      x: destTarget[0],
      y: destTarget[1],
      z: destTarget[2],
      duration: dur,
      ease: 'power3.out',
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.copy(targetVec.current);
          controlsRef.current.update();
        } else {
          camera.lookAt(targetVec.current);
        }
      }
    });
  }, [activeStage, projects, reducedMotion, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      enableZoom={false}
      enablePan={false}
      minAzimuthAngle={-0.65}
      maxAzimuthAngle={0.65}
      minPolarAngle={0.78}
      maxPolarAngle={1.46}
    />
  );
};

interface FramedDisplayProps {
  project: EnrichedProject;
  textureUrl: string;
  active: boolean;
  theme: ThemeMode;
  reducedMotion: boolean;
  onSelect: () => void;
  onHoverChange: (project: EnrichedProject | null) => void;
}

const FramedProjectDisplay: React.FC<FramedDisplayProps> = ({
  project,
  textureUrl,
  active,
  theme,
  reducedMotion,
  onSelect,
  onHoverChange
}) => {
  const [hovered, setHovered] = useState(false);
  const tex = usePhotoTexture(textureUrl);
  const highlighted = active || hovered;
  const isLight = theme === 'light';

  const yaw = Math.atan2(-project.roomTarget[0], 10.2 - project.roomTarget[2]);
  const stoneColor = isLight ? '#e8dfd0' : '#182834';
  const trimColor = highlighted ? '#e0a14a' : '#b87320';

  return (
    <group
      position={project.roomTarget}
      rotation={[0, yaw, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverChange(project);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stepped Octagonal Museum Plinth (No plain boxy cubes) */}
      <group position={[0, -1.48, 0]}>
        {/* Lower Floor Plinth */}
        <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.88, 0.96, 0.16, 8]} />
          <meshStandardMaterial color={stoneColor} roughness={0.42} metalness={0.12} />
        </mesh>
        {/* Brass Inlay Band */}
        <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.84, 0.018, 10, 32]} />
          <meshStandardMaterial color={trimColor} metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Fluted Pedestal Column */}
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.52, 0.54, 16]} />
          <meshStandardMaterial color={stoneColor} roughness={0.38} metalness={0.15} />
        </mesh>
        {/* Top Brass Collar */}
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.48, 0.44, 0.05, 16]} />
          <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Floor Accent Halo */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.96, 1.04, 32]} />
          <meshBasicMaterial
            color={highlighted ? '#e0a14a' : '#b87320'}
            transparent
            opacity={highlighted ? 0.75 : 0.28}
          />
        </mesh>
      </group>

      {/* Brass Neck Mount */}
      <mesh position={[0, -0.66, -0.04]}>
        <cylinderGeometry args={[0.04, 0.05, 0.24, 16]} />
        <meshStandardMaterial color="#b87320" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Gallery Framed Photograph */}
      <Float speed={reducedMotion ? 0 : highlighted ? 1.8 : 0.8} floatIntensity={reducedMotion ? 0 : 0.05}>
        <group scale={highlighted ? 1.08 : 1}>
          {/* Deep Peacock Slate Inner Bezel */}
          <mesh castShadow>
            <boxGeometry args={[2.0, 1.18, 0.08]} />
            <meshStandardMaterial color="#162428" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Outer Brushed Gold Frame */}
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.08, 1.26, 0.04]} />
            <meshStandardMaterial
              color={trimColor}
              emissive={highlighted ? '#e0a14a' : '#000000'}
              emissiveIntensity={highlighted ? 0.35 : 0}
              metalness={0.82}
              roughness={0.22}
            />
          </mesh>
          {/* Bright Real-World Photograph */}
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[1.88, 1.06]} />
            {tex ? (
              <meshBasicMaterial map={tex} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#223644" roughness={0.4} />
            )}
          </mesh>
        </group>
      </Float>

      {/* Crisp Numbered Caption */}
      <Billboard position={[0, 0.88, 0]}>
        <Text
          fontSize={0.14}
          color={highlighted ? '#b87320' : isLight ? '#162428' : '#f5efe4'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.014}
          outlineColor={isLight ? '#faf6ee' : '#0c141a'}
        >
          {`${String(project.index).padStart(2, '0')} · ${project.shortTitle}`}
        </Text>
      </Billboard>
    </group>
  );
};

interface StudioRoomProps {
  projects: EnrichedProject[];
  activeStage: number;
  theme: ThemeMode;
  reducedMotion: boolean;
  onOpenProject: (project: EnrichedProject) => void;
  onOpenAbout: () => void;
  onHoverProject: (project: EnrichedProject | null) => void;
}

const RoomSceneInner: React.FC<StudioRoomProps> = ({
  projects,
  activeStage,
  theme,
  reducedMotion,
  onOpenProject,
  onOpenAbout,
  onHoverProject
}) => {
  const studioTex = usePhotoTexture('/images/about-studio.jpg');
  const isLight = theme === 'light';

  const floorTex = useMemo(() => getMuseumFloorTexture(isLight), [isLight]);
  const skyTex = useMemo(() => getSkyDomeTexture(isLight), [isLight]);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      skyTex.dispose();
    };
  }, [floorTex, skyTex]);

  const stoneColor = isLight ? '#e8dfd0' : '#16242e';
  const pillarPositions = [-7.2, -4.4, -2.1, 2.1, 4.4, 7.2];

  return (
    <group>
      <StudioEnvironment />
      <RoomCameraRig activeStage={activeStage} projects={projects} reducedMotion={reducedMotion} />

      <ambientLight intensity={isLight ? 0.95 : 0.72} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 5.2, 1.5]} intensity={18} color="#e0a14a" distance={22} />

      {/* Seamless Atmospheric Gradient Sky Dome (No cut-off box edges!) */}
      <mesh>
        <sphereGeometry args={[36, 32, 24]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Veined Travertine / Obsidian Museum Rotunda Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[24, 64]} />
        <meshStandardMaterial map={floorTex} roughness={0.48} metalness={0.14} />
      </mesh>

      {/* Concentric Brass Floor Inlay Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]}>
        <ringGeometry args={[6.4, 6.46, 96]} />
        <meshBasicMaterial color="#b87320" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]}>
        <ringGeometry args={[3.4, 3.45, 64]} />
        <meshBasicMaterial color="#0f766e" transparent opacity={0.35} />
      </mesh>

      {/* Architectural Rotunda Colonnade & Cornice Arch */}
      {pillarPositions.map((px, i) => {
        const pz = -4.2 + Math.abs(px) * 0.26;
        return (
          <group key={i} position={[px, 0, pz]}>
            {/* Base */}
            <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
              <boxGeometry args={[0.72, 0.4, 0.72]} />
              <meshStandardMaterial color={stoneColor} roughness={0.45} />
            </mesh>
            {/* Fluted Column */}
            <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.28, 4.7, 16]} />
              <meshStandardMaterial color={stoneColor} roughness={0.42} />
            </mesh>
            {/* Brass Capital Trim */}
            <mesh position={[0, 5.15, 0]}>
              <cylinderGeometry args={[0.38, 0.26, 0.18, 16]} />
              <meshStandardMaterial color="#b87320" metalness={0.82} roughness={0.24} />
            </mesh>
          </group>
        );
      })}

      {/* Curved Architectural Architrave Header */}
      <mesh position={[0, 5.45, -3.4]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.4, 0.14, 12, 64, Math.PI]} />
        <meshStandardMaterial color={stoneColor} roughness={0.45} />
      </mesh>

      {/* Center Raised Rotunda Feature: Research Studio -> /#/about */}
      <group
        position={[0, 3.35, -3.9]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenAbout();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.76, 2.16, 0.09]} />
          <meshStandardMaterial color="#b87320" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[1.6, 2.0, 0.07]} />
          <meshStandardMaterial color="#162428" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.46, 1.86]} />
          {studioTex ? (
            <meshBasicMaterial map={studioTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#1f2d38" />
          )}
        </mesh>
        <Billboard position={[0, 1.32, 0]}>
          <Text
            fontSize={0.14}
            color="#b87320"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.014}
            outlineColor={isLight ? '#faf6ee' : '#0c141a'}
          >
            RESEARCH STUDIO · ABOUT ↗
          </Text>
        </Billboard>
      </group>

      {/* Warm Floating Dust Motes */}
      {!reducedMotion && (
        <Sparkles
          count={55}
          scale={[14, 5, 8]}
          position={[0, 2.4, -0.5]}
          size={2.2}
          speed={0.28}
          color="#e0a14a"
          opacity={0.55}
        />
      )}

      {/* 6 Staggered Luxury Framed Exhibits */}
      {projects.map((proj, idx) => (
        <FramedProjectDisplay
          key={proj.id}
          project={proj}
          textureUrl={proj.previewImage}
          active={activeStage === idx + 1}
          theme={theme}
          reducedMotion={reducedMotion}
          onSelect={() => onOpenProject(proj)}
          onHoverChange={onHoverProject}
        />
      ))}
    </group>
  );
};

export const StudioRoomCanvas: React.FC<StudioRoomProps> = (props) => {
  const bg = props.theme === 'light' ? '#faf6ee' : '#0c141a';
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [0, 3.25, 10.6], fov: 46, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 22, 46]} />
      <RoomSceneInner {...props} />
    </Canvas>
  );
};
