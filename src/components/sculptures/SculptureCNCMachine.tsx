import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Project 04 — Smart Predictive Maintenance AI:
 * Industrial CNC milling machine digital twin with moving gantry, spinning spindle, and sensor rings.
 */
export const SculptureCNCMachine: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const gantryRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Group | null>(null);
  const bitRef = useRef<THREE.Mesh | null>(null);
  const sensorRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (gantryRef.current) {
      gantryRef.current.position.z = Math.sin(t * (active ? 1.4 : 0.7)) * 0.35;
    }
    if (headRef.current) {
      headRef.current.position.x = Math.cos(t * (active ? 1.9 : 0.9)) * 0.38;
    }
    if (bitRef.current) {
      bitRef.current.rotation.y += active ? 0.55 : 0.28;
    }
    if (sensorRingRef.current) {
      sensorRingRef.current.rotation.z = t * 0.8;
    }
  });

  const steelMat = <meshStandardMaterial color="#1a1f2e" metalness={0.9} roughness={0.24} />;
  const accentMat = <meshStandardMaterial color={PALETTE.gold} metalness={0.92} roughness={0.18} />;

  return (
    <group>
      {/* Heavy Industrial CNC Machine Bed */}
      <mesh position={[0, -0.78, 0]}>
        <boxGeometry args={[1.95, 0.38, 1.55]} />
        {steelMat}
      </mesh>
      {/* T-Slot Worktable & Billet Workpiece */}
      <mesh position={[0, -0.54, 0]}>
        <boxGeometry args={[1.45, 0.1, 1.15]} />
        <meshStandardMaterial color="#2a3142" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[0.72, 0.18, 0.58]} />
        {accentMat}
      </mesh>

      {/* Side Rails */}
      {[-0.86, 0.86].map((rx, i) => (
        <mesh key={i} position={[rx, -0.52, 0]}>
          <boxGeometry args={[0.14, 0.14, 1.48]} />
          <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.2} />
        </mesh>
      ))}

      {/* Moving Gantry Bridge */}
      <group ref={gantryRef}>
        {[-0.86, 0.86].map((gx, i) => (
          <mesh key={i} position={[gx, 0.18, 0]}>
            <boxGeometry args={[0.16, 1.25, 0.24]} />
            {steelMat}
          </mesh>
        ))}
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[1.9, 0.24, 0.26]} />
          {steelMat}
        </mesh>
        <mesh position={[0, 0.72, 0.14]}>
          <boxGeometry args={[1.65, 0.06, 0.03]} />
          <meshBasicMaterial color={PALETTE.cyan} />
        </mesh>

        {/* Sliding Z-Axis Spindle Head */}
        <group ref={headRef} position={[0, 0.34, 0.12]}>
          <mesh>
            <boxGeometry args={[0.34, 0.65, 0.28]} />
            <meshStandardMaterial color="#0f172a" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <cylinderGeometry args={[0.11, 0.08, 0.28, 16]} />
            {accentMat}
          </mesh>
          {/* Rotating Cutting Tool Bit */}
          <mesh ref={bitRef} position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.04, 0.015, 0.26, 6]} />
            <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.1} />
          </mesh>
        </group>
      </group>

      {/* Digital Twin Telemetry Ring */}
      <mesh ref={sensorRingRef} position={[0, -0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.18, 0.02, 8, 64]} />
        <meshBasicMaterial color="#fb7185" transparent opacity={0.75} />
      </mesh>
    </group>
  );
};
