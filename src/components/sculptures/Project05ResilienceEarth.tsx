import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getProceduralEarthTexture, PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project05ResilienceEarth: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const earthRef = useRef<THREE.Mesh | null>(null);
  const satRef = useRef<THREE.Group | null>(null);
  const droneRef = useRef<THREE.Group | null>(null);

  const earthTex = useMemo(() => getProceduralEarthTexture(), []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (earthRef.current) {
      earthRef.current.rotation.y = t * (active ? 0.45 : 0.22);
    }
    if (satRef.current) {
      satRef.current.rotation.y = -t * 0.55;
      satRef.current.rotation.z = 0.35;
    }
    if (droneRef.current) {
      droneRef.current.rotation.y = t * 0.9;
    }
  });

  return (
    <group>
      {/* Miniature Earth */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[0.88, 40, 40]} />
        <meshStandardMaterial map={earthTex} roughness={0.45} metalness={0.2} />
      </mesh>
      {/* Atmospheric Rim */}
      <mesh>
        <sphereGeometry args={[0.94, 32, 32]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.14} side={THREE.BackSide} />
      </mesh>

      {/* Holographic Weather & Satellite Network Rings */}
      <group ref={satRef}>
        <mesh rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[1.38, 0.018, 8, 80]} />
          <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.65} />
        </mesh>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.38, 0, Math.sin(a) * 1.38]}>
              <boxGeometry args={[0.14, 0.08, 0.08]} />
              <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1} />
            </mesh>
          );
        })}
      </group>

      {/* Orbiting Rescue Drones & Emergency Beacons */}
      <group ref={droneRef}>
        {[0, Math.PI].map((a, idx) => (
          <group key={idx} position={[Math.cos(a) * 1.15, 0.55 - idx * 0.9, Math.sin(a) * 1.15]}>
            <mesh>
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#fb7185" emissive="#fb7185" emissiveIntensity={1.4} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.18, 0.015, 8, 24]} />
              <meshBasicMaterial color={PALETTE.cyan} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
