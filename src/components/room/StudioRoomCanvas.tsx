import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Float, Stars, Text } from '@react-three/drei';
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
        // Keep subtle surface material if image fails to load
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
  const targetVec = useRef(new THREE.Vector3(0.3, 1.5, -0.4));

  useEffect(() => {
    let destPos: [number, number, number] = [6.4, 4.6, 8.6];
    let destTarget: [number, number, number] = [0.2, 1.5, -0.4];

    if (activeStage >= 1 && activeStage <= projects.length) {
      const p = projects[activeStage - 1];
      destPos = p.roomCamera;
      destTarget = p.roomTarget;
    } else if (activeStage === projects.length + 1) {
      destPos = [0.3, 2.5, 2.8];
      destTarget = [0.0, 2.35, -4.3];
    }

    const dur = reducedMotion ? 0.05 : 1.1;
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
    const px = state.pointer.x * 0.24;
    const py = state.pointer.y * 0.14;
    camera.lookAt(targetVec.current.x + px, targetVec.current.y + py, targetVec.current.z);
  });

  return null;
};

interface FramedDisplayProps {
  project: EnrichedProject;
  textureUrl: string;
  active: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

const FramedProjectDisplay: React.FC<FramedDisplayProps> = ({
  project,
  textureUrl,
  active,
  reducedMotion,
  onSelect
}) => {
  const [hovered, setHovered] = useState(false);
  const tex = usePhotoTexture(textureUrl);

  const highlighted = active || hovered;

  // Compute rotation so the framed screen faces gently toward the studio center/viewer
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
      {/* Brushed Steel & Brass Display Stand */}
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[0.38, 0.44, 0.08, 24]} />
        <meshStandardMaterial color="#1f2026" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.45, -0.05]}>
        <cylinderGeometry args={[0.04, 0.05, 0.65, 16]} />
        <meshStandardMaterial color="#d39b5f" metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Gallery Framed 16:9 Display Panel */}
      <Float speed={reducedMotion ? 0 : highlighted ? 1.8 : 0.9} floatIntensity={reducedMotion ? 0 : 0.07}>
        <group scale={highlighted ? 1.07 : 1}>
          {/* Outer Titanium Bezel */}
          <mesh castShadow>
            <boxGeometry args={[2.06, 1.22, 0.08]} />
            <meshStandardMaterial color="#181920" metalness={0.88} roughness={0.22} />
          </mesh>
          {/* Warm Amber Rim Accent */}
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.11, 1.27, 0.04]} />
            <meshStandardMaterial
              color={highlighted ? '#d39b5f' : '#2a2b31'}
              emissive={highlighted ? '#d39b5f' : '#000000'}
              emissiveIntensity={highlighted ? 0.35 : 0}
              metalness={0.8}
              roughness={0.25}
            />
          </mesh>
          {/* Real-World Photographic Screen */}
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.94, 1.09]} />
            <meshStandardMaterial
              map={tex ?? undefined}
              color={tex ? '#ffffff' : '#1b1d24'}
              roughness={0.25}
              metalness={0.05}
            />
          </mesh>
        </group>
      </Float>

      {/* Clean Gallery Caption Below/Above */}
      <Billboard position={[0, 0.88, 0]}>
        <Text
          fontSize={0.13}
          color={highlighted ? '#d39b5f' : '#ede7db'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.012}
          outlineColor="#101114"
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
  const aboutTex = usePhotoTexture('/images/about-studio.jpg');

  useFrame(() => {
    if (!mugRef.current) return;
    const targetRot = mugKnocked ? 1.18 : 0;
    mugRef.current.rotation.z = THREE.MathUtils.lerp(mugRef.current.rotation.z, targetRot, 0.12);
  });

  const wallColor = theme === 'dark' ? '#15161b' : '#ded7c8';
  const floorColor = theme === 'dark' ? '#101116' : '#d2c9b6';
  const deskColor = theme === 'dark' ? '#241e1a' : '#9c7c5c';

  return (
    <group>
      <StudioEnvironment />
      <RoomCameraRig activeStage={activeStage} projects={projects} reducedMotion={reducedMotion} />

      <ambientLight intensity={theme === 'dark' ? 0.65 : 0.9} />
      <directionalLight position={[7, 10, 8]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight
        position={[-2.2, 3.3, 0.8]}
        intensity={lampOn ? 22 : 2}
        color="#d39b5f"
        distance={15}
      />
      <pointLight position={[2.8, 4.2, 2.5]} intensity={12} color="#ede7db" distance={18} />

      {/* Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color={floorColor} roughness={0.55} metalness={0.22} />
      </mesh>
      <gridHelper args={[16, 16, '#d39b5f', theme === 'dark' ? '#22242c' : '#c6bda8']} position={[0, 0.01, 0]} />

      {/* Architectural Gallery Walls */}
      <mesh position={[0, 3.5, -4.6]} receiveShadow>
        <boxGeometry args={[15, 7, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[-5.6, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[13, 7, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>

      <Stars radius={40} depth={25} count={360} factor={2.2} fade speed={0.35} />

      {/* Wall Framed About Studio Photo (Stage 07 -> /#/about) */}
      <group
        position={[0, 2.45, -4.42]}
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
          <boxGeometry args={[1.65, 2.1, 0.08]} />
          <meshStandardMaterial color="#2a2b31" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.45, 1.9]} />
          <meshStandardMaterial
            map={aboutTex ?? undefined}
            color={aboutTex ? '#ffffff' : '#1d1f27'}
            roughness={0.35}
          />
        </mesh>
        <Billboard position={[0, 1.32, 0]}>
          <Text
            fontSize={0.14}
            color="#d39b5f"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.012}
            outlineColor="#101114"
          >
            AMRITA · ABOUT SAI ↗
          </Text>
        </Billboard>
      </group>

      {/* Main Studio Desk & Architectural Pedestals */}
      <mesh position={[0, 0.72, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 0.14, 2.1]} />
        <meshStandardMaterial color={deskColor} roughness={0.45} metalness={0.2} />
      </mesh>

      <mesh position={[-3.4, 0.35, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.7, 1.2]} />
        <meshStandardMaterial color="#191a1f" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[3.2, 0.3, 1.6]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.6, 1.2]} />
        <meshStandardMaterial color="#191a1f" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[2.8, 0.35, -2.4]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.7, 1.3]} />
        <meshStandardMaterial color="#191a1f" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[-2.8, 0.4, -2.4]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.8, 1.3]} />
        <meshStandardMaterial color="#191a1f" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Interactive Brass Architect Lamp (Double-click to toggle!) */}
      <group
        position={[-1.9, 0.8, -0.8]}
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
          <meshStandardMaterial color="#2a2b31" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.42, 0]} rotation={[0, 0, -0.2]}>
          <cylinderGeometry args={[0.024, 0.024, 0.8, 10]} />
          <meshStandardMaterial color="#d39b5f" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.14, 0.78, 0]} rotation={[0, 0, -0.6]}>
          <coneGeometry args={[0.2, 0.26, 16]} />
          <meshStandardMaterial
            color={lampOn ? '#d39b5f' : '#2a2b31'}
            emissive={lampOn ? '#d39b5f' : '#000000'}
            emissiveIntensity={lampOn ? 1.15 : 0}
          />
        </mesh>
      </group>

      {/* Interactive Ceramic Mug (Click to knock!) */}
      <group
        ref={mugRef}
        position={[1.75, 0.91, 0.35]}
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
          <meshStandardMaterial color="#ede7db" roughness={0.3} />
        </mesh>
        <mesh position={[0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.055, 0.016, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#ede7db" roughness={0.3} />
        </mesh>
      </group>

      {/* 6 Real-World Framed Photographic Displays in the 3D Room */}
      {projects.map((proj, idx) => (
        <FramedProjectDisplay
          key={proj.id}
          project={proj}
          textureUrl={proj.previewImage}
          active={activeStage === idx + 1}
          reducedMotion={reducedMotion}
          onSelect={() => onOpenProject(proj)}
        />
      ))}
    </group>
  );
};

export const StudioRoomCanvas: React.FC<StudioRoomProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [6.4, 4.6, 8.6], fov: 44, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[props.theme === 'dark' ? '#101114' : '#e9e2d3']} />
      <fog attach="fog" args={[props.theme === 'dark' ? '#101114' : '#e9e2d3', 15, 36]} />
      <RoomSceneInner {...props} />
    </Canvas>
  );
};
