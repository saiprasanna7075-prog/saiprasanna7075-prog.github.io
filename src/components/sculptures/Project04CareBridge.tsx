import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project04CareBridge: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const heartRef = useRef<THREE.Group | null>(null);
  const scanRef = useRef<THREE.Mesh | null>(null);
  const crossRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (heartRef.current) {
      const pulse = 1 + Math.sin(t * (active ? 5 : 3)) * 0.09;
      heartRef.current.scale.setScalar(pulse);
      heartRef.current.rotation.y = t * 0.5;
    }
    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 2.1) * 0.9;
    }
    if (crossRef.current) {
      crossRef.current.rotation.y = -t * 0.6;
    }
  });

  return (
    <group>
      {/* Titanium Capsule Top & Base */}
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.92, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#181d2f" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.05, 0]} rotation={[Math.PI, 0, 0]}>
        <sphereGeometry args={[0.92, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#181d2f" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Glass Medical Capsule Body */}
      <mesh>
        <cylinderGeometry args={[0.92, 0.92, 2.1, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#cffafe"
          transparent
          opacity={0.18}
          roughness={0.08}
          transmission={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Glowing Digital Heart Core */}
      <group ref={heartRef} position={[0, 0.05, 0]}>
        <mesh position={[-0.14, 0.06, 0]}>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={1.25} />
        </mesh>
        <mesh position={[0.14, 0.06, 0]}>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={1.25} />
        </mesh>
        <mesh position={[0, -0.18, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.36, 0.45, 20]} />
          <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={1.25} />
        </mesh>
      </group>

      {/* Orbiting Healthcare Cross Symbols */}
      <group ref={crossRef}>
        {[0, Math.PI].map((a, idx) => (
          <group key={idx} position={[Math.cos(a) * 1.25, 0.25, Math.sin(a) * 1.25]}>
            <mesh>
              <boxGeometry args={[0.09, 0.32, 0.06]} />
              <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.1} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.32, 0.09, 0.06]} />
              <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Vertical Laser Scanning Ring */}
      <mesh ref={scanRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.025, 12, 64]} />
        <meshBasicMaterial color={PALETTE.cyan} />
      </mesh>
    </group>
  );
};
