import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioTexturePack } from '../studioTextures';

interface FallDetectionCornerRigProps {
  textures: StudioTexturePack;
  activeStop: number;
  hoveredStop: number | null;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop: (stopIdx: number | null) => void;
}

export const FallDetectionCornerRig: React.FC<FallDetectionCornerRigProps> = ({
  textures,
  activeStop,
  hoveredStop,
  reducedMotion,
  onSelectStop,
  onHoverStop
}) => {
  const camHeadRef = useRef<THREE.Group | null>(null);
  const camLedRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const scanLineRef = useRef<THREE.Mesh | null>(null);

  const active = activeStop === 3 || hoveredStop === 3;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (camHeadRef.current) {
      const targetYaw = active ? Math.PI / 4 : Math.PI / 4 + (reducedMotion ? 0 : Math.sin(t * 0.65) * 0.36);
      const targetPitch = active ? -0.35 : -0.45 + (reducedMotion ? 0 : Math.cos(t * 0.45) * 0.06);
      camHeadRef.current.rotation.y = THREE.MathUtils.lerp(camHeadRef.current.rotation.y, targetYaw, dt * 4);
      camHeadRef.current.rotation.x = THREE.MathUtils.lerp(camHeadRef.current.rotation.x, targetPitch, dt * 4);
    }

    if (camLedRef.current && !reducedMotion) {
      camLedRef.current.emissiveIntensity = active
        ? 2.1
        : 0.4 + Math.max(0, Math.sin(t * 3.8)) * 1.1;
    }

    if (scanLineRef.current && !reducedMotion) {
      const sweep = Math.sin(t * 1.4) * 0.24;
      scanLineRef.current.position.y = sweep;
    }
  });

  return (
    <group name="Project03_FallDetection">
      {/* === CORNER MOUNTED WHITE MATTE AI SURVEILLANCE CAMERA === */}
      <group
        position={[-2.94, 3.22, -2.94]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(3);
        }}
        onPointerOver={() => onHoverStop(3)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Wall Corner Mounting Bracket */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.16, 0.14, 0.16]} />
          <meshStandardMaterial color="#e8e4dc" roughness={0.35} />
        </mesh>
        <mesh position={[0.07, 0.02, 0.07]} rotation={[Math.PI / 4, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.025, 0.028, 0.16, 12]} />
          <meshStandardMaterial color="#dcd7ce" roughness={0.38} />
        </mesh>

        {/* Rotating AI Optical Camera Housing */}
        <group ref={camHeadRef} position={[0.14, -0.04, 0.14]} rotation={[-0.45, Math.PI / 4, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.115, 22, 22]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.28} />
          </mesh>
          {/* Black Glass Optical Lens Face + IR Ring */}
          <mesh position={[0, 0, 0.095]}>
            <cylinderGeometry args={[0.068, 0.068, 0.036, 20]} />
            <meshPhysicalMaterial color="#0b0e14" metalness={0.85} roughness={0.1} clearcoat={1} />
          </mesh>
          {/* Status Indicator LED */}
          <mesh position={[0.048, 0.045, 0.095]}>
            <sphereGeometry args={[0.013, 10, 10]} />
            <meshStandardMaterial
              ref={camLedRef}
              color={active ? '#22c55e' : '#00e5ff'}
              emissive={active ? '#22c55e' : '#00e5ff'}
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      </group>

      {/* === FRAMED "POSE TRACKING" DISPLAY ON RIGHT WALL === */}
      <group
        position={[-1.62, 2.52, -3.09]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(3);
        }}
        onPointerOver={() => onHoverStop(3)}
        onPointerOut={() => onHoverStop(null)}
      >
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.94, 0.055]} />
          <meshStandardMaterial color="#18191e" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.26, 0.82]} />
          <meshStandardMaterial
            map={textures.posePoster}
            emissive="#ffffff"
            emissiveMap={textures.posePoster}
            emissiveIntensity={active ? 1.25 : 0.72}
            roughness={0.22}
          />
        </mesh>
        <mesh ref={scanLineRef} position={[0, 0, 0.034]}>
          <planeGeometry args={[1.24, 0.015]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={active ? 0.65 : 0.25} />
        </mesh>
      </group>
    </group>
  );
};
