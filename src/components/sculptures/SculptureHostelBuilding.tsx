import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Project 05 — Hostel Management System:
 * Interactive 3D multi-story hostel/dormitory building with glowing rooms and skybridge.
 */
export const SculptureHostelBuilding: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const bldgRef = useRef<THREE.Group | null>(null);
  const beaconRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (bldgRef.current) {
      bldgRef.current.rotation.y = t * (active ? 0.45 : 0.18);
    }
    if (beaconRef.current) {
      beaconRef.current.scale.setScalar(1 + Math.sin(t * 3.5) * 0.2);
    }
  });

  const floors = [-0.45, -0.1, 0.25, 0.6];

  return (
    <group ref={bldgRef}>
      {/* Campus Foundation Courtyard */}
      <mesh position={[0, -0.82, 0]}>
        <boxGeometry args={[2.0, 0.16, 1.55]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Left & Right Dormitory Wings */}
      {[-0.52, 0.52].map((wx, wIdx) => (
        <group key={wIdx} position={[wx, 0.08, 0]}>
          <mesh>
            <boxGeometry args={[0.72, 1.65, 0.88]} />
            <meshPhysicalMaterial
              color="#13192b"
              metalness={0.82}
              roughness={0.2}
              clearcoat={0.75}
            />
          </mesh>
          {/* Roof Gold Trim */}
          <mesh position={[0, 0.86, 0]}>
            <boxGeometry args={[0.78, 0.08, 0.94]} />
            <meshStandardMaterial color={PALETTE.gold} metalness={0.92} roughness={0.18} />
          </mesh>

          {/* Glowing Room Windows */}
          {floors.map((fy, fIdx) =>
            [-0.18, 0.18].map((rx, rIdx) => (
              <mesh key={`${fIdx}-${rIdx}`} position={[rx, fy, 0.45]}>
                <boxGeometry args={[0.18, 0.16, 0.02]} />
                <meshStandardMaterial
                  color={(fIdx + rIdx + wIdx) % 3 === 0 ? PALETTE.gold : PALETTE.cyan}
                  emissive={(fIdx + rIdx + wIdx) % 3 === 0 ? PALETTE.gold : PALETTE.cyan}
                  emissiveIntensity={1.15}
                />
              </mesh>
            ))
          )}
        </group>
      ))}

      {/* Central Glass Atrium & Skybridge */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.42, 0.45, 0.48]} />
        <meshPhysicalMaterial color="#93c5fd" transparent opacity={0.45} roughness={0.1} />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[0.42, 0.65, 0.52]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Rooftop Status Beacon */}
      <mesh ref={beaconRef} position={[0, 1.05, 0]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
};
