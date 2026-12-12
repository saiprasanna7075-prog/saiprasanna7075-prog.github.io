import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project09CareerBriefcase: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const lidRef = useRef<THREE.Group | null>(null);
  const docsRef = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.45;
    }
    if (lidRef.current) {
      const targetAngle = active ? -0.78 : -0.36 - Math.sin(t * 1.4) * 0.12;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetAngle, 0.08);
    }
    docsRef.current.forEach((doc, idx) => {
      if (!doc) return;
      doc.position.y = 0.25 + idx * 0.22 + Math.sin(t * 2 + idx) * 0.07;
    });
  });

  return (
    <group ref={groupRef}>
      {/* Briefcase Bottom Shell */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[1.55, 0.36, 1.05]} />
        <meshStandardMaterial color="#121420" metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Metallic Gold Trim */}
      <mesh position={[0, -0.17, 0.53]}>
        <boxGeometry args={[1.56, 0.05, 0.03]} />
        <meshStandardMaterial color={PALETTE.gold} metalness={0.95} roughness={0.16} />
      </mesh>

      {/* Hinged Lid */}
      <group ref={lidRef} position={[0, -0.17, -0.52]}>
        <mesh position={[0, 0.14, 0.52]}>
          <boxGeometry args={[1.55, 0.22, 1.05]} />
          <meshStandardMaterial color="#161928" metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Briefcase Handle */}
        <mesh position={[0, 0.32, 1.02]}>
          <torusGeometry args={[0.2, 0.035, 10, 24, Math.PI]} />
          <meshStandardMaterial color={PALETTE.gold} metalness={0.95} roughness={0.18} />
        </mesh>
      </group>

      {/* Floating Holographic Resumes & AI Career Cards */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            docsRef.current[i] = el;
          }}
          position={[(i - 1) * 0.38, 0.3 + i * 0.2, (i - 1) * 0.12]}
          rotation={[0, (i - 1) * 0.25, 0]}
        >
          <boxGeometry args={[0.42, 0.56, 0.025]} />
          <meshPhysicalMaterial
            color={i === 1 ? PALETTE.gold : PALETTE.cyan}
            emissive={i === 1 ? PALETTE.gold : PALETTE.cyan}
            emissiveIntensity={0.45}
            transparent
            opacity={0.72}
          />
        </mesh>
      ))}

      {/* Digital Company Connection Nodes */}
      {[-0.85, 0, 0.85].map((x, idx) => (
        <mesh key={idx} position={[x, 1.05, 0]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  );
};
