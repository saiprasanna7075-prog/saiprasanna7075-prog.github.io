import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project03WineML: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const molRef = useRef<THREE.Group | null>(null);

  const bottleGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.95),
      new THREE.Vector2(0.32, -0.95),
      new THREE.Vector2(0.34, -0.88),
      new THREE.Vector2(0.34, 0.05),
      new THREE.Vector2(0.28, 0.28),
      new THREE.Vector2(0.11, 0.52),
      new THREE.Vector2(0.11, 0.95),
      new THREE.Vector2(0.13, 0.98),
      new THREE.Vector2(0.0, 0.98)
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  const glassGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.95),
      new THREE.Vector2(0.22, -0.95),
      new THREE.Vector2(0.04, -0.9),
      new THREE.Vector2(0.035, -0.35),
      new THREE.Vector2(0.24, -0.15),
      new THREE.Vector2(0.26, 0.16),
      new THREE.Vector2(0.21, 0.34),
      new THREE.Vector2(0.19, 0.34),
      new THREE.Vector2(0.23, 0.15),
      new THREE.Vector2(0.2, -0.14),
      new THREE.Vector2(0.0, -0.32)
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * (active ? 0.5 : 0.2);
    }
    if (molRef.current) {
      molRef.current.rotation.y = -t * 0.7;
      molRef.current.rotation.x = Math.sin(t * 0.5) * 0.25;
    }
  });

  const bars = [0.85, 0.62, 0.95, 0.48, 0.74];

  return (
    <group ref={groupRef}>
      {/* Wine Bottle */}
      <mesh geometry={bottleGeo} position={[-0.36, 0.05, 0]}>
        <meshPhysicalMaterial
          color="#132a1d"
          roughness={0.12}
          metalness={0.1}
          clearcoat={1}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Gold Foil Neck & Label */}
      <mesh position={[-0.36, 0.85, 0]}>
        <cylinderGeometry args={[0.118, 0.118, 0.3, 24]} />
        <meshStandardMaterial color={PALETTE.gold} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[-0.36, -0.35, 0]}>
        <cylinderGeometry args={[0.346, 0.346, 0.45, 28, 1, true]} />
        <meshStandardMaterial color="#f5f5f7" roughness={0.5} />
      </mesh>

      {/* Wine Glass + Ruby Liquid */}
      <mesh geometry={glassGeo} position={[0.45, 0.05, 0.15]}>
        <meshPhysicalMaterial color="#e0f2fe" roughness={0.05} transmission={0.82} transparent opacity={0.55} />
      </mesh>
      <mesh position={[0.45, -0.02, 0.15]}>
        <sphereGeometry args={[0.2, 24, 16, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62]} />
        <meshPhysicalMaterial color="#7f1d1d" emissive="#450a0a" roughness={0.15} clearcoat={1} />
      </mesh>

      {/* Orbiting Chemical Molecules */}
      <group ref={molRef} position={[0, 0.35, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 1.15, Math.sin(a * 2) * 0.35, Math.sin(a) * 1.15]}>
              <mesh>
                <sphereGeometry args={[0.09, 14, 14]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? PALETTE.purple : PALETTE.gold}
                  emissive={i % 2 === 0 ? PALETTE.purple : PALETTE.gold}
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ML Feature Importance Bars */}
      <group position={[0, -1.05, 0.72]}>
        {bars.map((h, i) => (
          <mesh key={i} position={[(i - 2) * 0.24, h * 0.32, 0]}>
            <boxGeometry args={[0.12, h * 0.65, 0.12]} />
            <meshStandardMaterial
              color={i === 2 ? PALETTE.gold : PALETTE.purple}
              emissive={i === 2 ? PALETTE.gold : PALETTE.purple}
              emissiveIntensity={0.65}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
