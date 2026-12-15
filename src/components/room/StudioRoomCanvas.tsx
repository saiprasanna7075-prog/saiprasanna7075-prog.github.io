import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Billboard, Float, OrbitControls, Sparkles, Text } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { EnrichedProject, ThemeMode } from '../../types/portfolio';
import { StudioEnvironment } from '../three/StudioEnvironment';
import { getMuseumFloorTexture, getSkyDomeTexture } from '../three/Materials';

/**
 * Reliable same-origin texture loader using fetch -> Blob -> Image -> Canvas/Texture.
 * Prevents Brave/Chrome HTTP cache CORS conflicts that leave TextureLoader blank.
 */
function usePhotoTexture(url: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    let createdTex: THREE.Texture | null = null;

    const load = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (!active) return;

        objectUrl = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          if (!active) {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            return;
          }
          const tex = new THREE.Texture(img);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          tex.needsUpdate = true;
          createdTex = tex;
          setTexture(tex);
          if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
            objectUrl = null;
          }
        };
        img.src = objectUrl;
      } catch {
        // Fallback material remains visible if offline
      }
    };

    void load();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (createdTex) createdTex.dispose();
    };
  }, [url]);

  return texture;
}

interface CarouselItemProps {
  project: EnrichedProject;
  index: number;
  total: number;
  isActive: boolean;
  theme: ThemeMode;
  reducedMotion: boolean;
  onFocus: () => void;
  onOpen: () => void;
  onHoverChange: (project: EnrichedProject | null) => void;
}

const CarouselExhibit: React.FC<CarouselItemProps> = ({
  project,
  index,
  total,
  isActive,
  theme,
  reducedMotion,
  onFocus,
  onOpen,
  onHoverChange
}) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group | null>(null);
  const tex = usePhotoTexture(project.previewImage);

  const isLight = theme === 'light';
  const radius = 5.4;
  // Angle around the carousel circle; index 0 starts at +Z (front facing camera)
  const angle = (index / total) * Math.PI * 2;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  const highlighted = isActive || hovered;
  const stoneColor = isLight ? '#e8dfd0' : '#182834';
  const trimColor = highlighted ? '#e0a14a' : '#b87320';

  useFrame(() => {
    if (!groupRef.current) return;
    const targetScale = isActive ? 1.24 : hovered ? 1.02 : 0.88;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  return (
    <group
      ref={groupRef}
      position={[x, 1.85, z]}
      rotation={[0, angle, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isActive) {
          onOpen();
        } else {
          onFocus();
        }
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
      {/* Sculpted Octagonal Pedestal */}
      <group position={[0, -1.55, 0]}>
        <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.92, 1.02, 0.16, 8]} />
          <meshStandardMaterial color={stoneColor} roughness={0.42} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.02, 10, 32]} />
          <meshStandardMaterial color={trimColor} metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.54, 0.62, 16]} />
          <meshStandardMaterial color={stoneColor} roughness={0.38} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.48, 0.44, 0.05, 16]} />
          <meshStandardMaterial color={trimColor} metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.0, 1.1, 32]} />
          <meshBasicMaterial
            color={isActive ? '#e0a14a' : '#b87320'}
            transparent
            opacity={isActive ? 0.9 : 0.25}
          />
        </mesh>
      </group>

      {/* Brass Neck Mount */}
      <mesh position={[0, -0.64, -0.04]}>
        <cylinderGeometry args={[0.045, 0.055, 0.26, 16]} />
        <meshStandardMaterial color="#b87320" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Large Hero 16:9 Framed Display */}
      <Float speed={reducedMotion ? 0 : isActive ? 1.5 : 0.6} floatIntensity={reducedMotion ? 0 : 0.05}>
        <group>
          <mesh castShadow>
            <boxGeometry args={[2.32, 1.36, 0.09]} />
            <meshStandardMaterial color="#162428" metalness={0.72} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.4, 1.44, 0.04]} />
            <meshStandardMaterial
              color={trimColor}
              emissive={isActive ? '#e0a14a' : '#000000'}
              emissiveIntensity={isActive ? 0.32 : 0}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          {/* Bright Unobscured Real-World Photograph (Front & Back so side/rear exhibits never show blank black backs) */}
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[2.2, 1.24]} />
            {tex ? (
              <meshBasicMaterial map={tex} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#223644" roughness={0.4} />
            )}
          </mesh>
          <mesh position={[0, 0, -0.05]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.2, 1.24]} />
            {tex ? (
              <meshBasicMaterial map={tex} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#223644" roughness={0.4} />
            )}
          </mesh>
        </group>
      </Float>

      {/* Crisp Numbered Caption */}
      <Billboard position={[0, 0.98, 0]}>
        <Text
          fontSize={isActive ? 0.16 : 0.12}
          color={highlighted ? '#b87320' : isLight ? '#162428' : '#f5efe4'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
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
  activeIndex: number;
  theme: ThemeMode;
  reducedMotion: boolean;
  onSelectIndex: (index: number) => void;
  onOpenProject: (project: EnrichedProject) => void;
  onOpenAbout: () => void;
  onHoverProject: (project: EnrichedProject | null) => void;
}

const CarouselSceneInner: React.FC<StudioRoomProps> = ({
  projects,
  activeIndex,
  theme,
  reducedMotion,
  onSelectIndex,
  onOpenProject,
  onOpenAbout,
  onHoverProject
}) => {
  const carouselRef = useRef<THREE.Group | null>(null);
  const currentAngle = useRef(0);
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

  // Smoothly rotate the 3D carousel ring so activeIndex moves to the front (+Z)
  useEffect(() => {
    if (!carouselRef.current) return;
    const total = projects.length;
    const targetStepAngle = -(activeIndex / total) * Math.PI * 2;

    // Take shortest angular path around the circle
    const twoPi = Math.PI * 2;
    let diff = (targetStepAngle - currentAngle.current) % twoPi;
    if (diff > Math.PI) diff -= twoPi;
    if (diff < -Math.PI) diff += twoPi;
    const finalAngle = currentAngle.current + diff;

    gsap.killTweensOf(carouselRef.current.rotation);
    gsap.to(carouselRef.current.rotation, {
      y: finalAngle,
      duration: reducedMotion ? 0.05 : 0.95,
      ease: 'power3.out',
      onUpdate: () => {
        if (carouselRef.current) {
          currentAngle.current = carouselRef.current.rotation.y;
        }
      }
    });
  }, [activeIndex, projects.length, reducedMotion]);

  const stoneColor = isLight ? '#e8dfd0' : '#16242e';
  const pillarPositions = [-7.8, -5.2, -2.5, 2.5, 5.2, 7.8];

  return (
    <group>
      <StudioEnvironment />

      <ambientLight intensity={isLight ? 0.95 : 0.75} />
      <directionalLight position={[4, 12, 10]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 4.8, 6.5]} intensity={20} color="#e0a14a" distance={20} />

      {/* Seamless Atmospheric Gradient Sky Dome */}
      <mesh>
        <sphereGeometry args={[38, 32, 24]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Veined Museum Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[24, 64]} />
        <meshStandardMaterial map={floorTex} roughness={0.48} metalness={0.14} />
      </mesh>

      {/* Concentric Brass Turntable Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5.35, 5.44, 96]} />
        <meshBasicMaterial color="#b87320" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[2.1, 2.16, 64]} />
        <meshBasicMaterial color="#0f766e" transparent opacity={0.4} />
      </mesh>

      {/* Clean Back Colonnade Pillars (No cut-off floating torus hoop!) */}
      {pillarPositions.map((px, i) => {
        const pz = -5.8 + Math.abs(px) * 0.22;
        return (
          <group key={i} position={[px, 0, pz]}>
            <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
              <boxGeometry args={[0.72, 0.4, 0.72]} />
              <meshStandardMaterial color={stoneColor} roughness={0.45} />
            </mesh>
            <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.28, 4.8, 16]} />
              <meshStandardMaterial color={stoneColor} roughness={0.42} />
            </mesh>
            <mesh position={[0, 5.25, 0]}>
              <cylinderGeometry args={[0.38, 0.26, 0.18, 16]} />
              <meshStandardMaterial color="#b87320" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        );
      })}

      {/* Center Rotunda Pedestal (Research Studio -> /#/about) */}
      <group
        position={[0, 2.2, 0]}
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
        <mesh position={[0, -1.65, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.75, 1.05, 1.1, 8]} />
          <meshStandardMaterial color={stoneColor} roughness={0.42} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.48, 1.84, 0.12]} />
          <meshStandardMaterial color="#b87320" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.3, 1.66]} />
          {studioTex ? (
            <meshBasicMaterial map={studioTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#1f2d38" />
          )}
        </mesh>
        <mesh position={[0, 0, -0.07]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.3, 1.66]} />
          {studioTex ? (
            <meshBasicMaterial map={studioTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#1f2d38" />
          )}
        </mesh>
      </group>

      {/* Warm Floating Dust Motes */}
      {!reducedMotion && (
        <Sparkles
          count={55}
          scale={[14, 5, 12]}
          position={[0, 2.4, 0]}
          size={2.2}
          speed={0.28}
          color="#e0a14a"
          opacity={0.55}
        />
      )}

      {/* Rotating 3D Carousel Ring of 6 Exhibits */}
      <group ref={carouselRef}>
        {projects.map((proj, idx) => (
          <CarouselExhibit
            key={proj.id}
            project={proj}
            index={idx}
            total={projects.length}
            isActive={idx === activeIndex}
            theme={theme}
            reducedMotion={reducedMotion}
            onFocus={() => onSelectIndex(idx)}
            onOpen={() => onOpenProject(proj)}
            onHoverChange={onHoverProject}
          />
        ))}
      </group>

      {/* Smooth OrbitControls focused on the front showcase exhibit */}
      <OrbitControls
        target={[0, 1.9, 4.4]}
        enableDamping
        dampingFactor={0.08}
        enableZoom={false}
        enablePan={false}
        minAzimuthAngle={-0.55}
        maxAzimuthAngle={0.55}
        minPolarAngle={0.95}
        maxPolarAngle={1.48}
      />
    </group>
  );
};

export const StudioRoomCanvas: React.FC<StudioRoomProps> = (props) => {
  const bg = props.theme === 'light' ? '#faf6ee' : '#0c141a';
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [0, 2.55, 10.6], fov: 44, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 22, 48]} />
      <CarouselSceneInner {...props} />
    </Canvas>
  );
};
