import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface ContactSceneProps {
  reducedMotion: boolean;
}

export const ContactScene: React.FC<ContactSceneProps> = ({ reducedMotion }) => {
  const spireRef = useRef<THREE.Group | null>(null);
  const pulseRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (spireRef.current) {
      spireRef.current.rotation.y = t * 0.45;
    }
    if (pulseRef.current) {
      const s = 1 + (t % 2) * 0.9;
      pulseRef.current.scale.set(s, s, 1);
      const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.65 - ((t % 2) / 2) * 0.65);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Terminal Podium */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 3.6, 0.4, 8]} />
        <meshStandardMaterial color="#0b0d17" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.0, 48]} />
        <meshBasicMaterial color={PALETTE.gold} />
      </mesh>

      {/* Expanding Signal Pulse */}
      <mesh ref={pulseRef} position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.5, 48]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.5} />
      </mesh>

      {/* Futuristic Communication Spire */}
      <group ref={spireRef} position={[0, 2.0, 0]}>
        <mesh>
          <octahedronGeometry args={[0.95, 0]} />
          <meshPhysicalMaterial
            color="#101526"
            metalness={0.85}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[1.15, 0]} />
          <meshBasicMaterial color={PALETTE.cyan} wireframe transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.75, 0.03, 12, 80]} />
          <meshStandardMaterial color={PALETTE.gold} metalness={0.95} roughness={0.18} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[2.1, 0.025, 12, 80]} />
          <meshBasicMaterial color={PALETTE.purple} transparent opacity={0.75} />
        </mesh>
      </group>
    </group>
  );
};
