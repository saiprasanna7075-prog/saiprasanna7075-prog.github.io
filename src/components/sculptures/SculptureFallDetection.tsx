import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Project 03 — Fall Detection:
 * Humanoid robot with glowing joints and animated MediaPipe pose-estimation skeleton.
 */
export const SculptureFallDetection: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const leftArmRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Group | null>(null);
  const torsoRef = useRef<THREE.Group | null>(null);
  const scanRingRef = useRef<THREE.Mesh | null>(null);

  const skeletonGeo = useMemo(() => {
    const pts = [
      // Spine & shoulders
      0, 0.92, 0.24, 0, 0.15, 0.24,
      -0.42, 0.68, 0.24, 0.42, 0.68, 0.24,
      // Arms
      -0.42, 0.68, 0.24, -0.55, 0.15, 0.24,
      0.42, 0.68, 0.24, 0.55, 0.15, 0.24,
      // Hips & legs
      -0.2, -0.1, 0.24, 0.2, -0.1, 0.24,
      -0.2, -0.1, 0.24, -0.2, -0.92, 0.24,
      0.2, -0.1, 0.24, 0.2, -0.92, 0.24
    ];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.rotation.y = Math.sin(t * 0.45) * (active ? 0.65 : 0.35);
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.z = active ? Math.sin(t * 2.2) * 0.14 : Math.sin(t * 1.1) * 0.05;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.22 + Math.sin(t * 2.2) * (active ? 0.34 : 0.14);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.22 - Math.sin(t * 2.2) * (active ? 0.34 : 0.14);
    }
    if (scanRingRef.current) {
      scanRingRef.current.position.y = Math.sin(t * 1.8) * 0.92;
    }
  });

  const jointMat = (
    <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.35} />
  );
  const armorMat = <meshStandardMaterial color="#181c2c" metalness={0.88} roughness={0.22} />;

  return (
    <group ref={rootRef}>
      <group ref={torsoRef} position={[0, 0.1, 0]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[0.36, 0.34, 0.36]} />
          {armorMat}
        </mesh>
        <mesh position={[0, 1.02, 0.18]}>
          <boxGeometry args={[0.26, 0.09, 0.04]} />
          {jointMat}
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.32, 0.22, 0.7, 8]} />
          {armorMat}
        </mesh>
        <mesh position={[0, 0.5, 0.21]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color={PALETTE.purple} emissive={PALETTE.purple} emissiveIntensity={1.4} />
        </mesh>

        <group ref={leftArmRef} position={[-0.42, 0.68, 0]}>
          <mesh><sphereGeometry args={[0.085, 14, 14]} />{jointMat}</mesh>
          <mesh position={[-0.08, -0.3, 0]}>
            <cylinderGeometry args={[0.055, 0.045, 0.52, 10]} />
            {armorMat}
          </mesh>
          <mesh position={[-0.1, -0.58, 0]}><sphereGeometry args={[0.07, 12, 12]} />{jointMat}</mesh>
        </group>

        <group ref={rightArmRef} position={[0.42, 0.68, 0]}>
          <mesh><sphereGeometry args={[0.085, 14, 14]} />{jointMat}</mesh>
          <mesh position={[0.08, -0.3, 0]}>
            <cylinderGeometry args={[0.055, 0.045, 0.52, 10]} />
            {armorMat}
          </mesh>
          <mesh position={[0.1, -0.58, 0]}><sphereGeometry args={[0.07, 12, 12]} />{jointMat}</mesh>
        </group>

        {/* Overlaid Pose-Estimation Wireframe Skeleton */}
        <lineSegments geometry={skeletonGeo}>
          <lineBasicMaterial color={PALETTE.gold} />
        </lineSegments>
      </group>

      {/* Pelvis & Legs */}
      <mesh position={[0, -0.1, 0]}><sphereGeometry args={[0.13, 14, 14]} />{jointMat}</mesh>
      {[-0.2, 0.2].map((lx, i) => (
        <group key={i} position={[lx, -0.55, 0]}>
          <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.075, 12, 12]} />{jointMat}</mesh>
          <mesh><cylinderGeometry args={[0.07, 0.06, 0.7, 10]} />{armorMat}</mesh>
          <mesh position={[0, -0.35, 0]}><sphereGeometry args={[0.07, 12, 12]} />{jointMat}</mesh>
        </group>
      ))}

      {/* YOLOv8 Tracking Bounding Box & Scan Ring */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[1.5, 2.3, 1.1]} />
        <meshBasicMaterial color={PALETTE.cyan} wireframe transparent opacity={0.28} />
      </mesh>
      <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.025, 12, 64]} />
        <meshBasicMaterial color={PALETTE.purple} transparent opacity={0.85} />
      </mesh>
    </group>
  );
};
