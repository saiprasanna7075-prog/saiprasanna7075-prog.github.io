import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioEnvironment } from '../../types/portfolio';
import { STUDIO_ENV_CONFIG } from '../../config/studio.config';
import { StudioTexturePack } from './studioTextures';

interface StudioRoomShellProps {
  textures: StudioTexturePack;
  envMode: StudioEnvironment;
  isDark: boolean;
  curtainsClosed: boolean;
  onToggleCurtains: () => void;
  onCycleEnv: () => void;
  reducedMotion: boolean;
}

export const StudioRoomShell: React.FC<StudioRoomShellProps> = ({
  textures,
  envMode,
  isDark,
  curtainsClosed,
  onToggleCurtains,
  onCycleEnv,
  reducedMotion
}) => {
  const envCfg = STUDIO_ENV_CONFIG[envMode];
  const rainGroupRef = useRef<THREE.Group | null>(null);
  const leftCurtainRef = useRef<THREE.Mesh | null>(null);
  const rightCurtainRef = useRef<THREE.Mesh | null>(null);

  const rainDrops = useMemo(() => {
    const arr: Array<[number, number, number]> = [];
    for (let i = 0; i < 42; i++) {
      arr.push([
        0.04,
        ((i * 73) % 140) / 100 - 0.7,
        ((i * 197) % 240) / 100 - 1.2
      ]);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    const targetScale = curtainsClosed ? 2.4 : 1.0;
    const targetShift = curtainsClosed ? 0.42 : 0;
    if (leftCurtainRef.current) {
      leftCurtainRef.current.scale.z = THREE.MathUtils.lerp(leftCurtainRef.current.scale.z, targetScale, dt * 5);
      leftCurtainRef.current.position.z = THREE.MathUtils.lerp(leftCurtainRef.current.position.z, -1.28 + targetShift, dt * 5);
    }
    if (rightCurtainRef.current) {
      rightCurtainRef.current.scale.z = THREE.MathUtils.lerp(rightCurtainRef.current.scale.z, targetScale, dt * 5);
      rightCurtainRef.current.position.z = THREE.MathUtils.lerp(rightCurtainRef.current.position.z, 1.28 - targetShift, dt * 5);
    }

    if (rainGroupRef.current && envMode === 'rain' && !reducedMotion) {
      rainGroupRef.current.children.forEach((child, idx) => {
        child.position.y -= dt * (1.8 + (idx % 3) * 0.45);
        if (child.position.y < -0.78) {
          child.position.y = 0.78;
        }
      });
    } else if (leftCurtainRef.current && !reducedMotion && envMode === 'morning') {
      leftCurtainRef.current.rotation.y = Math.sin(t * 0.8) * 0.015;
    }
  });

  const wallColor = isDark ? '#9a7e67' : '#d8c7b6';
  const skirtingColor = isDark ? '#543524' : '#8e5e3d';

  return (
    <group name="StudioRoomArchitecture">
      {/* Raised Thick Dark Walnut Floor Platform */}
      <mesh position={[0, -0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.6, 0.16, 6.6]} />
        <meshStandardMaterial
          map={textures.walnutFloorColor}
          roughnessMap={textures.walnutFloorRough}
          roughness={0.55}
          metalness={0.06}
        />
      </mesh>
      {/* Solid Beveled Walnut Platform Edge */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[6.66, 0.12, 6.66]} />
        <meshStandardMaterial color={isDark ? '#4a2b1a' : '#8c5b37'} roughness={0.58} />
      </mesh>

      {/* Back-Right Wall (-Z) & Back-Left Wall (-X) */}
      <mesh position={[0, 1.94, -3.21]} receiveShadow>
        <boxGeometry args={[6.6, 4.04, 0.18]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[-3.21, 1.94, 0]} receiveShadow>
        <boxGeometry args={[0.18, 4.04, 6.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Architectural Dark Walnut Floor Skirting Baseboards */}
      <mesh position={[0, 0.09, -3.11]}>
        <boxGeometry args={[6.36, 0.18, 0.03]} />
        <meshStandardMaterial color={skirtingColor} roughness={0.55} />
      </mesh>
      <mesh position={[-3.11, 0.09, 0]}>
        <boxGeometry args={[0.03, 0.18, 6.36]} />
        <meshStandardMaterial color={skirtingColor} roughness={0.55} />
      </mesh>

      {/* Subtle Wall Electrical Outlet under Desk */}
      <mesh position={[-3.1, 0.34, 0.72]}>
        <boxGeometry args={[0.02, 0.11, 0.16]} />
        <meshStandardMaterial color="#d8d2c7" roughness={0.5} />
      </mesh>

      {/* Textured Woven Taupe-Charcoal Wool Carpet */}
      <mesh position={[-0.42, 0.008, 0.48]} receiveShadow>
        <boxGeometry args={[2.55, 0.016, 2.25]} />
        <meshStandardMaterial map={textures.carpet} roughness={0.95} />
      </mesh>

      {/* === PANORAMIC 3-PANEL WINDOW ON LEFT WALL (-X) WITH COIMBATORE MOUNTAINS === */}
      <group
        position={[-3.09, 2.18, -0.04]}
        onClick={(e) => {
          e.stopPropagation();
          onCycleEnv();
        }}
      >
        {/* Outer Black Steel Window Frame */}
        <mesh castShadow>
          <boxGeometry args={[0.08, 1.72, 2.74]} />
          <meshStandardMaterial color="#16171c" metalness={0.55} roughness={0.38} />
        </mesh>

        {/* Illuminated Coimbatore Mountain Landscape Panorama */}
        <mesh position={[0.044, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.58, 1.56]} />
          <meshBasicMaterial
            map={textures.mountainView}
            toneMapped={false}
          />
        </mesh>

        {/* Physical Reflective Glass Pane Overlay */}
        <mesh position={[0.052, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.58, 1.56]} />
          <meshPhysicalMaterial
            color="#d8e9ff"
            transparent
            opacity={envMode === 'rain' ? 0.16 : 0.06}
            roughness={envMode === 'rain' ? 0.18 : 0.05}
            metalness={0.1}
            clearcoat={1}
          />
        </mesh>

        {/* Vertical Mullions Dividing Panoramic Glass into 3 Panels */}
        {[-0.44, 0.44].map((mz, idx) => (
          <mesh key={idx} position={[0.058, 0, mz]}>
            <boxGeometry args={[0.032, 1.58, 0.048]} />
            <meshStandardMaterial color="#16171c" metalness={0.6} roughness={0.32} />
          </mesh>
        ))}

        {/* Horizontal Top Transom Bar */}
        <mesh position={[0.058, 0.48, 0]}>
          <boxGeometry args={[0.032, 0.042, 2.6]} />
          <meshStandardMaterial color="#16171c" metalness={0.6} roughness={0.32} />
        </mesh>

        {/* Window Sill */}
        <mesh position={[0.08, -0.88, 0]}>
          <boxGeometry args={[0.16, 0.055, 2.86]} />
          <meshStandardMaterial color="#232225" roughness={0.45} />
        </mesh>

        {/* Curtain Rod + Cream Linen Fabric Curtains */}
        <mesh position={[0.12, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 3.04, 12]} />
          <meshStandardMaterial color="#18181d" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh ref={leftCurtainRef} position={[0.12, -0.05, -1.28]} castShadow>
          <boxGeometry args={[0.09, 1.94, 0.34]} />
          <meshStandardMaterial color="#d8cfc3" roughness={0.9} />
        </mesh>
        <mesh ref={rightCurtainRef} position={[0.12, -0.05, 1.28]} castShadow>
          <boxGeometry args={[0.09, 1.94, 0.34]} />
          <meshStandardMaterial color="#d8cfc3" roughness={0.9} />
        </mesh>

        {/* Animated Raindrops on Window during Rain Mode */}
        {envCfg.rainOpacity > 0 && (
          <group ref={rainGroupRef}>
            {rainDrops.map((pos, idx) => (
              <mesh key={idx} position={pos}>
                <boxGeometry args={[0.008, 0.065, 0.008]} />
                <meshBasicMaterial color="#a8c9ea" transparent opacity={0.68} />
              </mesh>
            ))}
          </group>
        )}

        {/* Transparent Click Hitbox for Curtains */}
        <mesh
          position={[0.15, -0.05, -1.3]}
          onClick={(e) => {
            e.stopPropagation();
            onToggleCurtains();
          }}
        >
          <boxGeometry args={[0.14, 1.9, 0.42]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      </group>
    </group>
  );
};
