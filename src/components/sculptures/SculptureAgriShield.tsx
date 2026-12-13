import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Project 01 — AgriShield AI:
 * Agricultural landscape with crops and hovering multi-rotor scanning drone.
 */
export const SculptureAgriShield: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const droneRef = useRef<THREE.Group | null>(null);
  const rotorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const scanRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (droneRef.current) {
      droneRef.current.position.y = 0.88 + Math.sin(t * 2.2) * 0.1;
      droneRef.current.position.x = Math.sin(t * (active ? 1.4 : 0.75)) * 0.42;
      droneRef.current.position.z = Math.cos(t * (active ? 1.4 : 0.75)) * 0.3;
      droneRef.current.rotation.y = t * 0.6;
    }
    rotorRefs.current.forEach((r) => {
      if (r) r.rotation.y += 0.45;
    });
    if (scanRef.current) {
      const mat = scanRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.16 + Math.abs(Math.sin(t * 2.6)) * 0.22;
    }
  });

  const cropPositions: Array<[number, number, number]> = [
    [-0.58, -0.35, -0.45],
    [-0.18, -0.32, -0.5],
    [0.24, -0.32, -0.42],
    [0.62, -0.35, -0.35],
    [-0.52, -0.32, 0.05],
    [-0.08, -0.25, 0.08],
    [0.36, -0.3, 0.12],
    [-0.42, -0.35, 0.52],
    [0.08, -0.32, 0.55],
    [0.52, -0.35, 0.48]
  ];

  return (
    <group>
      {/* Terraced Agricultural Landscape Slab */}
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[1.18, 1.28, 0.26, 6]} />
        <meshStandardMaterial color="#1e1b18" metalness={0.5} roughness={0.65} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[1.08, 1.16, 0.16, 6]} />
        <meshStandardMaterial color="#064e3b" roughness={0.6} />
      </mesh>
      {/* Elevated Contour Ridge */}
      <mesh position={[0.1, -0.46, -0.05]}>
        <cylinderGeometry args={[0.68, 0.85, 0.14, 6]} />
        <meshStandardMaterial color="#047857" roughness={0.55} />
      </mesh>
      {/* GIS Perimeter Ring */}
      <mesh position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.02, 8, 48]} />
        <meshBasicMaterial color={PALETTE.cyan} />
      </mesh>

      {/* Crop Rows & Plants */}
      {cropPositions.map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]} scale={idx % 3 === 0 ? 1.15 : 0.92}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.22, 8]} />
            <meshStandardMaterial color="#15803d" roughness={0.6} />
          </mesh>
          <mesh position={[0.07, 0.18, 0]} rotation={[0, 0, -0.5]} scale={[1.3, 0.15, 0.65]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#10b981" emissive="#064e3b" roughness={0.4} />
          </mesh>
          <mesh position={[-0.07, 0.18, 0]} rotation={[0, 0, 0.5]} scale={[1.3, 0.15, 0.65]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#34d399" emissive="#064e3b" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Hovering Agricultural Drone + Multi-Spectral Scan Cone */}
      <group ref={droneRef} position={[0, 0.88, 0]}>
        <mesh>
          <boxGeometry args={[0.32, 0.1, 0.22]} />
          <meshStandardMaterial color="#181c2b" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.07, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color={PALETTE.cyan} />
        </mesh>
        {[
          [-0.28, 0.04, -0.22],
          [0.28, 0.04, -0.22],
          [-0.28, 0.04, 0.22],
          [0.28, 0.04, 0.22]
        ].map(([rx, ry, rz], i) => (
          <group key={i} position={[rx, ry, rz]}>
            <mesh position={[-rx * 0.4, -0.02, -rz * 0.4]} rotation={[0, Math.atan2(rx, rz), 0]}>
              <boxGeometry args={[0.03, 0.025, 0.3]} />
              <meshStandardMaterial color="#334155" metalness={0.8} />
            </mesh>
            <mesh
              ref={(el) => {
                rotorRefs.current[i] = el;
              }}
            >
              <boxGeometry args={[0.26, 0.012, 0.03]} />
              <meshBasicMaterial color={PALETTE.cyan} />
            </mesh>
          </group>
        ))}

        {/* Holographic Crop Scan Cone */}
        <mesh ref={scanRef} position={[0, -0.68, 0]}>
          <coneGeometry args={[0.56, 1.25, 24, 1, true]} />
          <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
