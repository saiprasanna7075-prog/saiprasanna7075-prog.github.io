import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Billboard, Float, OrbitControls, Text } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { EnrichedProject, ThemeMode } from '../../types/portfolio';
import { StudioEnvironment } from '../three/StudioEnvironment';
import { universeAudio } from '../../utils/audio';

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
        // Fallback color shows smoothly if image fails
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
  const targetVec = useRef(new THREE.Vector3(0, 1.45, -0.8));

  useEffect(() => {
    let destPos: [number, number, number] = [0, 3.1, 9.6];
    let destTarget: [number, number, number] = [0, 1.45, -0.8];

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
      minPolarAngle={0.75}
      maxPolarAngle={1.48}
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
}

const FramedProjectDisplay: React.FC<FramedDisplayProps> = ({
  project,
  textureUrl,
  active,
  theme,
  reducedMotion,
  onSelect
}) => {
  const [hovered, setHovered] = useState(false);
  const tex = usePhotoTexture(textureUrl);
  const highlighted = active || hovered;

  // Face each framed screen cleanly toward the viewer camera at (0, 2.5, 9)
  const yaw = Math.atan2(-project.roomTarget[0], 9.2 - project.roomTarget[2]);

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
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Architectural Pedestal Stand */}
      <mesh position={[0, -1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.78, 0.9]} />
        <meshStandardMaterial color={theme === 'light' ? '#dfd4be' : '#182834'} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.68, -0.04]}>
        <cylinderGeometry args={[0.04, 0.05, 0.3, 16]} />
        <meshStandardMaterial color="#b87320" metalness={0.85} roughness={0.22} />
      </mesh>

      <Float speed={reducedMotion ? 0 : highlighted ? 1.8 : 0.8} floatIntensity={reducedMotion ? 0 : 0.05}>
        <group scale={highlighted ? 1.07 : 1}>
          {/* Outer Brass & Slate Gallery Frame */}
          <mesh castShadow>
            <boxGeometry args={[1.88, 1.12, 0.08]} />
            <meshStandardMaterial color="#162428" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[1.94, 1.18, 0.04]} />
            <meshStandardMaterial
              color={highlighted ? '#e0a14a' : '#b87320'}
              metalness={0.78}
              roughness={0.25}
            />
          </mesh>
          {/* Bright Unobscured Real-World Photograph */}
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.76, 0.99]} />
            {tex ? (
              <meshBasicMaterial map={tex} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#223644" roughness={0.4} />
            )}
          </mesh>
        </group>
      </Float>

      <Billboard position={[0, 0.84, 0]}>
        <Text
          fontSize={0.13}
          color={highlighted ? '#b87320' : theme === 'light' ? '#162428' : '#f5efe4'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.012}
          outlineColor={theme === 'light' ? '#faf6ee' : '#0c141a'}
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
}

const RoomSceneInner: React.FC<StudioRoomProps> = ({
  projects,
  activeStage,
  theme,
  reducedMotion,
  onOpenProject,
  onOpenAbout
}) => {
  const [lampOn, setLampOn] = useState(true);
  const studioTex = usePhotoTexture('/images/about-studio.jpg');
  const isLight = theme === 'light';
  const wallColor = isLight ? '#efe7d8' : '#132029';
  const floorColor = isLight ? '#e5dbc7' : '#0e1921';

  return (
    <group>
      <StudioEnvironment />
      <RoomCameraRig activeStage={activeStage} projects={projects} reducedMotion={reducedMotion} />

      <ambientLight intensity={isLight ? 1.05 : 0.78} />
      <directionalLight position={[6, 10, 8]} intensity={1.35} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 4.5, 2]} intensity={lampOn ? 18 : 4} color="#e0a14a" distance={18} />

      {/* Floor & Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 24]} />
        <meshStandardMaterial color={floorColor} roughness={0.62} metalness={0.1} />
      </mesh>
      <gridHelper args={[20, 20, '#b87320', isLight ? '#d5cab4' : '#223644']} position={[0, 0.01, 0]} />

      {/* Back Curved Gallery Wall */}
      <mesh position={[0, 3.6, -4.4]} receiveShadow>
        <boxGeometry args={[22, 7.2, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>

      {/* Center Wall Research Artwork (Non-duplicate -> opens /#/about) */}
      <group
        position={[0, 3.1, -4.22]}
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
        <mesh>
          <boxGeometry args={[1.7, 2.1, 0.08]} />
          <meshStandardMaterial color="#b87320" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.52, 1.92]} />
          {studioTex ? (
            <meshBasicMaterial map={studioTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#1f2d38" />
          )}
        </mesh>
        <Billboard position={[0, 1.25, 0]}>
          <Text
            fontSize={0.13}
            color="#b87320"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.012}
            outlineColor={isLight ? '#faf6ee' : '#0c141a'}
          >
            RESEARCH STUDIO · ABOUT ↗
          </Text>
        </Billboard>
      </group>

      {/* Subtle Interactive Ceiling Gallery Lamp */}
      <group
        position={[0, 4.75, 0.2]}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setLampOn((v) => !v);
          universeAudio.playChime(620);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <torusGeometry args={[1.4, 0.03, 10, 64]} />
          <meshStandardMaterial
            color={lampOn ? '#e0a14a' : '#2a3a42'}
            emissive={lampOn ? '#e0a14a' : '#000000'}
            emissiveIntensity={lampOn ? 1.1 : 0}
          />
        </mesh>
      </group>

      {/* All 6 Real-World Framed Photographs Arranged in Wide Semicircle */}
      {projects.map((proj, idx) => (
        <FramedProjectDisplay
          key={proj.id}
          project={proj}
          textureUrl={proj.previewImage}
          active={activeStage === idx + 1}
          theme={theme}
          reducedMotion={reducedMotion}
          onSelect={() => onOpenProject(proj)}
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
      camera={{ position: [0, 3.1, 9.6], fov: 46, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 18, 42]} />
      <RoomSceneInner {...props} />
    </Canvas>
  );
};
