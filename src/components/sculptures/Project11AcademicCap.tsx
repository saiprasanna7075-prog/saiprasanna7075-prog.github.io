import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project11AcademicCap: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const capRef = useRef<THREE.Group | null>(null);
  const tasselRef = useRef<THREE.Mesh | null>(null);
  const booksRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (capRef.current) {
      capRef.current.position.y = 0.55 + Math.sin(t * 1.6) * 0.09;
      capRef.current.rotation.y = t * (active ? 0.55 : 0.24);
    }
    if (tasselRef.current) {
      tasselRef.current.rotation.z = Math.sin(t * 2.4) * 0.14;
    }
    if (booksRef.current) {
      booksRef.current.rotation.y = -t * 0.18;
    }
  });

  return (
    <group>
      {/* Floating Graduation Cap (Mortarboard) */}
      <group ref={capRef} position={[0, 0.55, 0]}>
        {/* Skullcap */}
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.42, 0.48, 0.34, 24]} />
          <meshStandardMaterial color="#121420" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Top Square Board */}
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[1.28, 0.06, 1.28]} />
          <meshStandardMaterial color="#16192a" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Gold Center Button & Swinging Tassel */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
          <meshStandardMaterial color={PALETTE.gold} metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh ref={tasselRef} position={[0.45, -0.18, 0.45]}>
          <cylinderGeometry args={[0.025, 0.05, 0.48, 12]} />
          <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.4} metalness={0.9} />
        </mesh>
      </group>

      {/* Digital Glowing Books */}
      <group ref={booksRef} position={[0, -0.42, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.1, 0.18, 0.78]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0.06, 0.2, 0]} rotation={[0, 0.22, 0]}>
          <boxGeometry args={[0.98, 0.16, 0.7]} />
          <meshStandardMaterial color={PALETTE.purple} emissive={PALETTE.purple} emissiveIntensity={0.35} />
        </mesh>
        {/* Holographic Transcript Records */}
        {[-0.78, 0.78].map((x, idx) => (
          <mesh key={idx} position={[x, 0.32, 0.25]} rotation={[0, idx === 0 ? 0.35 : -0.35, 0]}>
            <boxGeometry args={[0.36, 0.52, 0.025]} />
            <meshPhysicalMaterial
              color={PALETTE.cyan}
              emissive={PALETTE.cyan}
              emissiveIntensity={0.45}
              transparent
              opacity={0.72}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
