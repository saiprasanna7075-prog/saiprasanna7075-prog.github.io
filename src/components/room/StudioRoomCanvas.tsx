import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Float, Text } from '@react-three/drei';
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
  const targetVec = useRef(new THREE.Vector3(0.4, 1.5, -0.4));

  useEffect(() => {
    let destPos: [number, number, number] = [6.8, 4.4, 8.8];
    let destTarget: [number, number, number] = [0.4, 1.5, -0.4];

    if (activeStage >= 1 && activeStage <= projects.length) {
      const p = projects[activeStage - 1];
      destPos = p.roomCamera;
      destTarget = p.roomTarget;
    } else if (activeStage === projects.length + 1) {
      destPos = [0.2, 2.4, 2.4];
      destTarget = [0.0, 2.35, -4.3];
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
        camera.lookAt(targetVec.current);
      }
    });
  }, [activeStage, projects, reducedMotion, camera]);

  useFrame((state) => {
    if (reducedMotion) return;
    const px = state.pointer.x * 0.22;
    const py = state.pointer.y * 0.12;
    camera.lookAt(targetVec.current.x + px, targetVec.current.y + py, targetVec.current.z);
  });

  return null;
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
  const yaw = Math.atan2(-project.roomTarget[0] * 0.35, 4.5);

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
      {/* Warm Brass & Walnut Gallery Stand */}
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[0.38, 0.44, 0.08, 24]} />
        <meshStandardMaterial color="#1e3138" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.45, -0.05]}>
        <cylinderGeometry args={[0.04, 0.05, 0.65, 16]} />
        <meshStandardMaterial color="#b87320" metalness={0.85} roughness={0.22} />
      </mesh>

      <Float speed={reducedMotion ? 0 : highlighted ? 1.8 : 0.9} floatIntensity={reducedMotion ? 0 : 0.07}>
        <group scale={highlighted ? 1.07 : 1}>
          {/* Brass & Slate Gallery Frame */}
          <mesh castShadow>
            <boxGeometry args={[2.08, 1.24, 0.08]} />
            <meshStandardMaterial color="#162428" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.14, 1.3, 0.04]} />
            <meshStandardMaterial
              color={highlighted ? '#e0a14a' : '#b87320'}
              metalness={0.78}
              roughness={0.25}
            />
          </mesh>
          {/* Bright Self-Illuminated Real-World Photograph */}
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.94, 1.09]} />
            {tex ? (
              <meshBasicMaterial map={tex} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#223644" roughness={0.4} />
            )}
          </mesh>
        </group>
      </Float>

      <Billboard position={[0, 0.9, 0]}>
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
  const [mugKnocked, setMugKnocked] = useState(false);
  const mugRef = useRef<THREE.Group | null>(null);
  const avatarTex = usePhotoTexture('/images/github-avatar.png');

  useFrame(() => {
    if (!mugRef.current) return;
    const targetRot = mugKnocked ? 1.18 : 0;
    mugRef.current.rotation.z = THREE.MathUtils.lerp(mugRef.current.rotation.z, targetRot, 0.12);
  });

  const isLight = theme === 'light';
  const wallColor = isLight ? '#efe7d8' : '#132029';
  const floorColor = isLight ? '#e5dbc7' : '#0e1921';
  const deskColor = isLight ? '#a87d4c' : '#2a221c';
  const plinthColor = isLight ? '#dfd4be' : '#182834';

  return (
    <group>
      <StudioEnvironment />
      <RoomCameraRig activeStage={activeStage} projects={projects} reducedMotion={reducedMotion} />

      <ambientLight intensity={isLight ? 1.05 : 0.72} />
      <directionalLight position={[7, 10, 8]} intensity={1.35} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight
        position={[-2.2, 3.3, 0.8]}
        intensity={lampOn ? 18 : 2}
        color="#e0a14a"
        distance={16}
      />
      <pointLight position={[2.8, 4.2, 2.5]} intensity={12} color="#faf6ee" distance={20} />

      {/* Warm Sandalwood / Peacock Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color={floorColor} roughness={0.62} metalness={0.1} />
      </mesh>
      <gridHelper args={[16, 16, '#b87320', isLight ? '#d5cab4' : '#223644']} position={[0, 0.01, 0]} />

      {/* Architectural Gallery Walls */}
      <mesh position={[0, 3.5, -4.6]} receiveShadow>
        <boxGeometry args={[16, 7, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </mesh>
      <mesh position={[-5.6, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[14, 7, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </mesh>

      {/* Center Wall Projection: Sai's Real Profile Portrait (Stage 07 -> /#/about) */}
      <group
        position={[0, 2.5, -4.42]}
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
        {/* Outer Traditional Gold Frame */}
        <mesh>
          <boxGeometry args={[2.0, 2.0, 0.08]} />
          <meshStandardMaterial color="#b87320" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[1.82, 1.82, 0.06]} />
          <meshStandardMaterial color="#162428" metalness={0.4} roughness={0.35} />
        </mesh>
        {/* Real Profile Photo Projection */}
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.66, 1.66]} />
          {avatarTex ? (
            <meshBasicMaterial map={avatarTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#b87320" />
          )}
        </mesh>
        <Billboard position={[0, 1.24, 0]}>
          <Text
            fontSize={0.14}
            color="#b87320"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.012}
            outlineColor={isLight ? '#faf6ee' : '#0c141a'}
          >
            SAI PRASANNA · ABOUT ↗
          </Text>
        </Billboard>
      </group>

      {/* Studio Desk & Pedestals */}
      <mesh position={[0, 0.72, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 0.14, 2.1]} />
        <meshStandardMaterial color={deskColor} roughness={0.48} metalness={0.15} />
      </mesh>
      <mesh position={[-3.4, 0.35, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.7, 1.2]} />
        <meshStandardMaterial color={plinthColor} roughness={0.4} />
      </mesh>
      <mesh position={[3.2, 0.3, 1.6]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.6, 1.2]} />
        <meshStandardMaterial color={plinthColor} roughness={0.4} />
      </mesh>
      <mesh position={[2.8, 0.35, -2.4]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.7, 1.3]} />
        <meshStandardMaterial color={plinthColor} roughness={0.4} />
      </mesh>
      <mesh position={[-2.8, 0.4, -2.4]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.8, 1.3]} />
        <meshStandardMaterial color={plinthColor} roughness={0.4} />
      </mesh>

      {/* Interactive Brass Lamp */}
      <group
        position={[-1.95, 0.8, -0.85]}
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
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.08, 16]} />
          <meshStandardMaterial color="#162428" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.42, 0]} rotation={[0, 0, -0.2]}>
          <cylinderGeometry args={[0.024, 0.024, 0.8, 10]} />
          <meshStandardMaterial color="#b87320" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0.14, 0.78, 0]} rotation={[0, 0, -0.6]}>
          <coneGeometry args={[0.2, 0.26, 16]} />
          <meshStandardMaterial
            color={lampOn ? '#e0a14a' : '#2a3a42'}
            emissive={lampOn ? '#e0a14a' : '#000000'}
            emissiveIntensity={lampOn ? 1.0 : 0}
          />
        </mesh>
      </group>

      {/* Interactive Ceramic Cup */}
      <group
        ref={mugRef}
        position={[1.85, 0.91, 0.35]}
        onClick={(e) => {
          e.stopPropagation();
          setMugKnocked((v) => !v);
          universeAudio.playChime(440);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <cylinderGeometry args={[0.1, 0.09, 0.22, 18]} />
          <meshStandardMaterial color="#0f766e" roughness={0.3} />
        </mesh>
        <mesh position={[0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.055, 0.016, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#0f766e" roughness={0.3} />
        </mesh>
      </group>

      {/* 6 Bright Real-World Photographic Displays */}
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
      camera={{ position: [6.8, 4.4, 8.8], fov: 44, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 18, 42]} />
      <RoomSceneInner {...props} />
    </Canvas>
  );
};
