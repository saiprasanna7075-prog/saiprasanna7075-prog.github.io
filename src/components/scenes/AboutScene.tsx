import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface AboutSceneProps {
  reducedMotion: boolean;
}

export const AboutScene: React.FC<AboutSceneProps> = ({ reducedMotion }) => {
  const sculptureRef = useRef<THREE.Group | null>(null);
  const ringRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (sculptureRef.current) {
      sculptureRef.current.rotation.y = Math.sin(t * 0.45) * 0.35;
    }
    if (ringRef.current) {
      ringRef.current.rotation.y = t * 0.35;
      ringRef.current.rotation.z = Math.sin(t * 0.3) * 0.15;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Reflective Pedestal */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.8, 0.3, 48]} />
        <meshStandardMaterial color="#0b0d17" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.15, 3.35, 64]} />
        <meshBasicMaterial color={PALETTE.cyan} />
      </mesh>

      {/* Interactive 3D Digital Cyber-Sculpture Representing Sai */}
      <Float speed={reducedMotion ? 0 : 1.5} floatIntensity={reducedMotion ? 0 : 0.35} rotationIntensity={0}>
        <group ref={sculptureRef} position={[0, 2.2, 0]}>
          {/* Sculpted Obsidian-Titanium Torso/Shoulders */}
          <mesh position={[0, -0.95, 0]} castShadow>
            <cylinderGeometry args={[0.72, 1.35, 1.3, 8]} />
            <meshStandardMaterial color="#121420" metalness={0.9} roughness={0.22} />
          </mesh>
          {/* Golden Collar Trim */}
          <mesh position={[0, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.76, 0.04, 12, 48]} />
            <meshStandardMaterial color={PALETTE.gold} metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Neck */}
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.26, 0.32, 0.45, 16]} />
            <meshStandardMaterial color="#1a1d2e" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Faceted Cyber-Head */}
          <mesh position={[0, 0.58, 0]} scale={[0.85, 1.05, 0.92]} castShadow>
            <icosahedronGeometry args={[0.75, 1]} />
            <meshPhysicalMaterial
              color="#141828"
              metalness={0.78}
              roughness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.1}
            />
          </mesh>
          {/* Holographic Visor */}
          <mesh position={[0, 0.62, 0.52]} scale={[1.05, 0.28, 0.4]}>
            <boxGeometry args={[0.88, 0.72, 0.5]} />
            <meshStandardMaterial
              color={PALETTE.cyan}
              emissive={PALETTE.cyan}
              emissiveIntensity={1.5}
              transparent
              opacity={0.85}
            />
          </mesh>
          {/* Inner Radiant Neural Core */}
          <mesh position={[0, -0.82, 0.68]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color={PALETTE.purple}
              emissive={PALETTE.purple}
              emissiveIntensity={1.8}
            />
          </mesh>
        </group>
      </Float>

      {/* Orbiting Holographic Knowledge Rings */}
      <group ref={ringRef} position={[0, 2.3, 0]}>
        <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
          <torusGeometry args={[2.3, 0.025, 12, 96]} />
          <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.75} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.4, 0]}>
          <torusGeometry args={[2.7, 0.025, 12, 96]} />
          <meshBasicMaterial color={PALETTE.gold} transparent opacity={0.75} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 2.5, Math.sin(a * 2) * 0.4, Math.sin(a) * 2.5]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? PALETTE.cyan : PALETTE.gold}
                emissive={i % 2 === 0 ? PALETTE.cyan : PALETTE.gold}
                emissiveIntensity={1.2}
              />
            </mesh>
          );
        })}
      </group>

      {!reducedMotion && <Sparkles count={45} scale={6} size={2} speed={0.4} color={PALETTE.cyan} />}
    </group>
  );
};
