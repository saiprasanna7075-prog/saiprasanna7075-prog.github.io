import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Project 06 — AI Answer Auditor:
 * AI verification core surrounded by orbiting floating documents and diagnostic scan rings.
 */
export const SculptureAnswerAuditor: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const coreRef = useRef<THREE.Group | null>(null);
  const docsRef = useRef<Array<THREE.Group | null>>([]);
  const scanRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * (active ? 0.9 : 0.45);
      coreRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
    docsRef.current.forEach((doc, idx) => {
      if (!doc) return;
      const a = (idx / 4) * Math.PI * 2 + t * (active ? 0.75 : 0.35);
      doc.position.x = Math.cos(a) * 1.12;
      doc.position.z = Math.sin(a) * 1.12;
      doc.position.y = Math.sin(t * 1.8 + idx) * 0.25;
      doc.rotation.y = -a + Math.PI / 2;
    });
    if (scanRingRef.current) {
      scanRingRef.current.rotation.z = -t * 0.7;
    }
  });

  return (
    <group>
      {/* Central AI Verification Core */}
      <group ref={coreRef}>
        <mesh>
          <octahedronGeometry args={[0.58, 0]} />
          <meshPhysicalMaterial
            color="#0e172a"
            metalness={0.85}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color={PALETTE.cyan} wireframe transparent opacity={0.65} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Gyroscopic Audit Rings */}
      <mesh ref={scanRingRef} rotation={[Math.PI / 2.6, 0.3, 0]}>
        <torusGeometry args={[1.38, 0.024, 10, 64]} />
        <meshBasicMaterial color={PALETTE.gold} transparent opacity={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 3, -0.4, 0]}>
        <torusGeometry args={[1.22, 0.02, 10, 64]} />
        <meshBasicMaterial color={PALETTE.purple} transparent opacity={0.65} />
      </mesh>

      {/* Floating Audited Documents */}
      {[0, 1, 2, 3].map((i) => (
        <group
          key={i}
          ref={(el) => {
            docsRef.current[i] = el;
          }}
        >
          <mesh>
            <boxGeometry args={[0.42, 0.56, 0.025]} />
            <meshPhysicalMaterial
              color="#0f172a"
              metalness={0.6}
              roughness={0.2}
              transparent
              opacity={0.88}
            />
          </mesh>
          {/* Verdict Glow Header on Document */}
          <mesh position={[0, 0.18, 0.018]}>
            <boxGeometry args={[0.3, 0.06, 0.01]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#10b981' : PALETTE.cyan} />
          </mesh>
          <mesh position={[-0.04, 0.02, 0.018]}>
            <boxGeometry args={[0.24, 0.03, 0.01]} />
            <meshBasicMaterial color={PALETTE.pearl} />
          </mesh>
          <mesh position={[-0.06, -0.08, 0.018]}>
            <boxGeometry args={[0.2, 0.03, 0.01]} />
            <meshBasicMaterial color={PALETTE.gold} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
