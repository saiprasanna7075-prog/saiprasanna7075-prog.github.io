import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Html, Stars } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { EnrichedProject, ThemeMode } from '../../types/portfolio';
import { StudioEnvironment } from '../three/StudioEnvironment';
import { SculptureSelector } from '../sculptures/SculptureSelector';
import { universeAudio } from '../../utils/audio';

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
  const targetVec = useRef(new THREE.Vector3(0.4, 1.5, 0));

  useEffect(() => {
    let destPos: [number, number, number] = [6.8, 5.2, 8.8];
    let destTarget: [number, number, number] = [0.2, 1.4, -0.2];

    if (activeStage >= 1 && activeStage <= projects.length) {
      const p = projects[activeStage - 1];
      destPos = p.roomCamera;
      destTarget = p.roomTarget;
    } else if (activeStage === projects.length + 1) {
      // Wall credentials stage
      destPos = [0.6, 2.7, 3.6];
      destTarget = [0.0, 2.4, -4.4];
    }

    const dur = reducedMotion ? 0.05 : 1.15;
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
    // Subtle mouse parallax around the focused target
    const px = state.pointer.x * 0.28;
    const py = state.pointer.y * 0.16;
    camera.lookAt(targetVec.current.x + px, targetVec.current.y + py, targetVec.current.z);
  });

  return null;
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
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const mugRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    if (!mugRef.current) return;
    const targetRot = mugKnocked ? 1.18 : 0;
    mugRef.current.rotation.z = THREE.MathUtils.lerp(mugRef.current.rotation.z, targetRot, 0.12);
  });

  const wallColor = theme === 'dark' ? '#16171d' : '#ded7c8';
  const floorColor = theme === 'dark' ? '#111216' : '#d4cbb8';
  const deskColor = theme === 'dark' ? '#241f1c' : '#9c7c5c';

  return (
    <group>
      <StudioEnvironment />
      <RoomCameraRig activeStage={activeStage} projects={projects} reducedMotion={reducedMotion} />

      <ambientLight intensity={theme === 'dark' ? 0.5 : 0.85} />
      <directionalLight position={[7, 10, 8]} intensity={1.45} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight
        position={[-2.4, 3.2, 0.6]}
        intensity={lampOn ? 24 : 2}
        color="#d39b5f"
        distance={14}
      />
      <pointLight position={[2.5, 4.0, 2.0]} intensity={12} color="#ede7db" distance={16} />

      {/* Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color={floorColor} roughness={0.65} metalness={0.18} />
      </mesh>
      {/* Subtle Architectural Floor Grid */}
      <gridHelper args={[16, 16, '#d39b5f', theme === 'dark' ? '#262730' : '#c6bda8']} position={[0, 0.01, 0]} />

      {/* Back & Left Studio Walls */}
      <mesh position={[0, 3.5, -4.6]} receiveShadow>
        <boxGeometry args={[14, 7, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[-5.4, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[12, 7, 0.25]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>

      {/* Window with Night Starlight */}
      <group position={[-5.25, 3.1, -1.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.6, 2.2, 0.08]} />
          <meshStandardMaterial color="#090b10" />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[2.35, 1.95]} />
          <meshBasicMaterial color="#0b1020" />
        </mesh>
      </group>
      <Stars radius={40} depth={25} count={450} factor={2.5} fade speed={0.4} />

      {/* Wall Framed Credentials (Stage 07 -> /about) */}
      <group
        position={[0, 2.55, -4.42]}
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
        {[-1.5, 0, 1.5].map((fx, i) => (
          <group key={i} position={[fx, 0, 0]}>
            <mesh>
              <boxGeometry args={[1.1, 0.82, 0.06]} />
              <meshStandardMaterial color="#2a2b31" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[0.92, 0.65]} />
              <meshStandardMaterial
                color={i === 1 ? '#d39b5f' : '#ede7db'}
                emissive={activeStage === projects.length + 1 ? '#d39b5f' : '#000000'}
                emissiveIntensity={0.25}
              />
            </mesh>
          </group>
        ))}
        <Html position={[0, 0.72, 0]} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
          <div className="rounded-full border border-[#d39b5f]/50 bg-[#101114]/90 px-2.5 py-0.5 font-mono-tech text-[10px] tracking-widest text-[#d39b5f] whitespace-nowrap">
            AMRITA · ABOUT SAI ↗
          </div>
        </Html>
      </group>

      {/* Main Studio Desk & Pedestals */}
      <mesh position={[0, 0.75, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.14, 2.0]} />
        <meshStandardMaterial color={deskColor} roughness={0.45} metalness={0.2} />
      </mesh>
      {[
        [-2.0, 0.37, -1.1],
        [2.0, 0.37, -1.1],
        [-2.0, 0.37, 0.5],
        [2.0, 0.37, 0.5]
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.06, 0.06, 0.74, 12]} />
          <meshStandardMaterial color="#22242a" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Side Plinths for Projects */}
      <mesh position={[-3.4, 0.35, 1.5]} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 1.05, 0.7, 8]} />
        <meshStandardMaterial color="#191a1f" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[3.2, 0.25, 1.6]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.5, 8]} />
        <meshStandardMaterial color="#191a1f" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[2.8, 0.4, -2.4]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.8, 1.7]} />
        <meshStandardMaterial color="#191a1f" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[-2.8, 0.45, -2.4]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.9, 1.7]} />
        <meshStandardMaterial color="#191a1f" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Interactive Desk Lamp (Double-click to toggle!) */}
      <group
        position={[-1.75, 0.82, -0.75]}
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
          <cylinderGeometry args={[0.025, 0.025, 0.8, 8]} />
          <meshStandardMaterial color="#d39b5f" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.14, 0.78, 0]} rotation={[0, 0, -0.6]}>
          <coneGeometry args={[0.2, 0.26, 16]} />
          <meshStandardMaterial
            color={lampOn ? '#d39b5f' : '#2a2b31'}
            emissive={lampOn ? '#d39b5f' : '#000000'}
            emissiveIntensity={lampOn ? 1.1 : 0}
          />
        </mesh>
      </group>

      {/* Interactive Coffee Mug (Click to knock!) */}
      <group
        ref={mugRef}
        position={[1.55, 0.94, 0.25]}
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
          <cylinderGeometry args={[0.11, 0.1, 0.24, 16]} />
          <meshStandardMaterial color="#ede7db" roughness={0.35} />
        </mesh>
        <mesh position={[0.11, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.06, 0.018, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#ede7db" roughness={0.35} />
        </mesh>
      </group>

      {/* All 6 Verified Repo Project Sculptures in the Room */}
      {projects.map((proj, idx) => {
        const isStageActive = activeStage === idx + 1;
        const isHovered = hoveredId === proj.id;
        const active = isStageActive || isHovered;

        return (
          <group
            key={proj.id}
            position={proj.roomTarget}
            onClick={(e) => {
              e.stopPropagation();
              onOpenProject(proj);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(proj.id);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <Float speed={reducedMotion ? 0 : active ? 2 : 1} floatIntensity={reducedMotion ? 0 : 0.12}>
              <group scale={active ? 0.72 : 0.62}>
                <SculptureSelector
                  sculptureId={proj.sculptureId}
                  active={active}
                  reducedMotion={reducedMotion}
                />
              </group>
            </Float>

            <Html position={[0, 1.35, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
              <div
                className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] tracking-wider whitespace-nowrap transition-all ${
                  active
                    ? 'border-[#d39b5f] bg-[#101114]/95 text-[#d39b5f]'
                    : 'border-white/15 bg-[#101114]/75 text-[#ede7db]/80'
                }`}
              >
                {String(proj.index).padStart(2, '0')} · {proj.roomObject}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

export const StudioRoomCanvas: React.FC<StudioRoomProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [6.8, 5.2, 8.8], fov: 44, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[props.theme === 'dark' ? '#101114' : '#e9e2d3']} />
      <fog attach="fog" args={[props.theme === 'dark' ? '#101114' : '#e9e2d3', 14, 34]} />
      <RoomSceneInner {...props} />
    </Canvas>
  );
};
