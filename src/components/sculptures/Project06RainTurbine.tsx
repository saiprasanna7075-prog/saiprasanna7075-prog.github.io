import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project06RainTurbine: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const rotorRef = useRef<THREE.Group | null>(null);
  const dropsRef = useRef<Array<THREE.Mesh | null>>([]);
  const sparksRef = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rotorRef.current) {
      rotorRef.current.rotation.y = t * (active ? 6.5 : 3.2);
    }
    dropsRef.current.forEach((drop, i) => {
      if (!drop) return;
      const y = 1.1 - ((t * 1.6 + i * 0.35) % 2.1);
      drop.position.y = y;
    });
    sparksRef.current.forEach((sp, i) => {
      if (!sp) return;
      const y = -0.9 + ((t * 2.1 + i * 0.4) % 1.9);
      sp.position.y = y;
    });
  });

  return (
    <group>
      {/* Transparent Cylindrical Turbine Housing */}
      <mesh>
        <cylinderGeometry args={[0.98, 0.98, 2.2, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.18}
          roughness={0.08}
          transmission={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <torusGeometry args={[0.98, 0.05, 12, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.12, 0]}>
        <torusGeometry args={[0.98, 0.05, 12, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Central Dynamo Shaft & Rotating Hydro Blades */}
      <mesh>
        <cylinderGeometry args={[0.14, 0.14, 2.1, 20]} />
        <meshStandardMaterial color={PALETTE.gold} metalness={0.92} roughness={0.18} />
      </mesh>
      <group ref={rotorRef}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0.45, 0, 0]} rotation={[0.48, 0, 0]}>
                <boxGeometry args={[0.68, 0.06, 0.28]} />
                <meshStandardMaterial color={PALETTE.cyan} metalness={0.75} roughness={0.22} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Flowing Water Droplets */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={`drop-${i}`}
            ref={(el) => {
              dropsRef.current[i] = el;
            }}
            position={[Math.cos(a) * 0.56, 0.5, Math.sin(a) * 0.56]}
          >
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshPhysicalMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.6} transparent opacity={0.85} />
          </mesh>
        );
      })}

      {/* Electrical Energy Particles */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={`spark-${i}`}
            ref={(el) => {
              sparksRef.current[i] = el;
            }}
            position={[Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15]}
          >
            <octahedronGeometry args={[0.06, 0]} />
            <meshBasicMaterial color={PALETTE.gold} />
          </mesh>
        );
      })}
    </group>
  );
};
