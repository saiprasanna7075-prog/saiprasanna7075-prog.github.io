import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Project 02 — NeuroML Studio:
 * Animated neural network brain with interconnected synaptic pathways and ML orbits.
 */
export const SculptureNeuroML: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const brainRef = useRef<THREE.Group | null>(null);
  const ringRef = useRef<THREE.Group | null>(null);

  const { nodes, lineGeo } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segs: number[] = [];
    for (let i = 0; i < 36; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const phi = Math.acos(1 - (2 * ((i % 18) + 0.5)) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = side * (0.22 + Math.abs(Math.sin(phi) * Math.cos(theta)) * 0.62);
      const y = Math.cos(phi) * 0.68 + 0.1;
      const z = Math.sin(phi) * Math.sin(theta) * 0.82;
      pts.push(new THREE.Vector3(x, y, z));
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 0.7) {
          segs.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
    return { nodes: pts, lineGeo: geo };
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (brainRef.current) {
      brainRef.current.rotation.y = t * (active ? 0.6 : 0.28);
      const pulse = 1 + Math.sin(t * (active ? 3.8 : 2.1)) * 0.04;
      brainRef.current.scale.setScalar(pulse);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.45;
      ringRef.current.rotation.x = Math.sin(t * 0.5) * 0.25;
    }
  });

  return (
    <group>
      <group ref={brainRef}>
        {/* Left & Right Neural Brain Hemispheres */}
        <mesh position={[-0.42, 0.1, 0]} scale={[0.85, 1.08, 1.25]}>
          <icosahedronGeometry args={[0.66, 2]} />
          <meshStandardMaterial
            color="#1b1535"
            emissive={PALETTE.purple}
            emissiveIntensity={0.45}
            wireframe
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0.42, 0.1, 0]} scale={[0.85, 1.08, 1.25]}>
          <icosahedronGeometry args={[0.66, 2]} />
          <meshStandardMaterial
            color="#102136"
            emissive={PALETTE.cyan}
            emissiveIntensity={0.45}
            wireframe
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>

        {/* Glowing Inner Decision Core */}
        <mesh position={[0, 0.08, 0]}>
          <octahedronGeometry args={[0.46, 1]} />
          <meshPhysicalMaterial
            color={PALETTE.purple}
            emissive={PALETTE.cyan}
            emissiveIntensity={0.65}
            transparent
            opacity={0.65}
            roughness={0.15}
          />
        </mesh>

        {/* Synaptic Connections & Firing Neurons */}
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color={PALETTE.cyan} transparent opacity={0.55} />
        </lineSegments>
        {nodes.map((p, idx) => (
          <mesh key={idx} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshBasicMaterial color={idx % 3 === 0 ? PALETTE.gold : idx % 2 === 0 ? PALETTE.cyan : PALETTE.purple} />
          </mesh>
        ))}
      </group>

      {/* Orbiting Neural Telemetry Rings */}
      <group ref={ringRef} position={[0, 0.08, 0]}>
        <mesh rotation={[Math.PI / 2.6, 0.3, 0]}>
          <torusGeometry args={[1.22, 0.022, 10, 64]} />
          <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.75} />
        </mesh>
        <mesh rotation={[-Math.PI / 2.8, -0.4, 0]}>
          <torusGeometry args={[1.34, 0.018, 10, 64]} />
          <meshBasicMaterial color={PALETTE.gold} transparent opacity={0.65} />
        </mesh>
      </group>
    </group>
  );
};
