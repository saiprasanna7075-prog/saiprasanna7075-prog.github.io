import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project07PolymerChain: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const chainRef = useRef<THREE.Group | null>(null);
  const beadsRef = useRef<Array<THREE.Mesh | null>>([]);

  const monomers = Array.from({ length: 12 }, (_, i) => {
    const t = i * 0.65;
    return [Math.cos(t) * 0.52, (i - 5.5) * 0.19, Math.sin(t) * 0.52] as [number, number, number];
  });

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (chainRef.current) {
      chainRef.current.rotation.y = t * (active ? 0.65 : 0.28);
    }
    beadsRef.current.forEach((bead, idx) => {
      if (!bead) return;
      const vib = Math.sin(t * (active ? 7 : 3.5) + idx) * (active ? 0.045 : 0.02);
      bead.position.x = monomers[idx][0] + vib;
    });
  });

  return (
    <group>
      <group ref={chainRef}>
        {monomers.map((pos, idx) => (
          <React.Fragment key={idx}>
            <mesh
              ref={(el) => {
                beadsRef.current[idx] = el;
              }}
              position={pos}
            >
              <sphereGeometry args={[idx % 3 === 0 ? 0.16 : 0.12, 18, 18]} />
              <meshPhysicalMaterial
                color={idx % 3 === 0 ? PALETTE.purple : idx % 2 === 0 ? PALETTE.cyan : PALETTE.gold}
                emissive={idx % 3 === 0 ? PALETTE.purple : PALETTE.cyan}
                emissiveIntensity={0.45}
                metalness={0.4}
                roughness={0.2}
                clearcoat={0.8}
              />
            </mesh>
            {/* Side branch functional groups */}
            {idx % 2 === 0 && (
              <mesh position={[pos[0] * 1.48, pos[1], pos[2] * 1.48]}>
                <octahedronGeometry args={[0.08, 0]} />
                <meshStandardMaterial color={PALETTE.pearl} emissive={PALETTE.cyan} emissiveIntensity={0.6} />
              </mesh>
            )}
          </React.Fragment>
        ))}

        {/* Helical Backbone Ribbon */}
        <mesh rotation={[0, 0, 0]}>
          <torusKnotGeometry args={[0.55, 0.03, 96, 12, 2, 3]} />
          <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Material Science Spectrum Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.85, 0]}>
        <torusGeometry args={[1.1, 0.025, 12, 64]} />
        <meshBasicMaterial color={PALETTE.purple} transparent opacity={0.75} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.85, 0]}>
        <torusGeometry args={[1.05, 0.02, 12, 64]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.65} />
      </mesh>
    </group>
  );
};
