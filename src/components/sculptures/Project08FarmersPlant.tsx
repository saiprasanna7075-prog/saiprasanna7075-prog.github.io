import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project08FarmersPlant: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const plantRef = useRef<THREE.Group | null>(null);
  const scannerRef = useRef<THREE.Mesh | null>(null);
  const reticleRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (plantRef.current) {
      plantRef.current.rotation.y = t * (active ? 0.4 : 0.16);
    }
    if (scannerRef.current) {
      scannerRef.current.position.y = 0.2 + Math.sin(t * 1.9) * 0.65;
    }
    if (reticleRef.current) {
      reticleRef.current.rotation.z = t * 1.8;
    }
  });

  const leafAngles = [0, 1.05, 2.1, 3.15, 4.2, 5.25];

  return (
    <group>
      {/* Smart Hydroponic Pot */}
      <mesh position={[0, -0.85, 0]}>
        <cylinderGeometry args={[0.52, 0.36, 0.55, 24]} />
        <meshStandardMaterial color="#181c2b" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.025, 10, 48]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Realistic Layered Botanical Plant */}
      <group ref={plantRef} position={[0, -0.5, 0]}>
        {/* Main Stem */}
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.045, 0.075, 1.2, 12]} />
          <meshStandardMaterial color="#15803d" roughness={0.55} />
        </mesh>

        {/* Botanical Leaves */}
        {leafAngles.map((a, idx) => {
          const y = 0.35 + (idx % 3) * 0.32;
          const tilt = 0.65 + (idx % 2) * 0.25;
          return (
            <group key={idx} position={[0, y, 0]} rotation={[0, a, 0]}>
              <mesh position={[0.36, 0.08, 0]} rotation={[0, 0, -tilt]} scale={[1.45, 0.12, 0.68]}>
                <sphereGeometry args={[0.26, 16, 12]} />
                <meshPhysicalMaterial color="#10b981" emissive="#064e3b" roughness={0.35} clearcoat={0.4} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Holographic Leaf-Scanning Plane */}
      <mesh ref={scannerRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.92, 48]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Digital Insect-Detection Targeting Reticle */}
      <mesh ref={reticleRef} position={[0.45, 0.42, 0.55]}>
        <torusGeometry args={[0.22, 0.018, 8, 24]} />
        <meshBasicMaterial color="#fb7185" />
      </mesh>

      {/* Agricultural NDVI Telemetry Bars */}
      <group position={[-0.78, -0.85, 0.55]}>
        {[0.45, 0.72, 0.58].map((h, i) => (
          <mesh key={i} position={[i * 0.18, h * 0.4, 0]}>
            <boxGeometry args={[0.1, h * 0.8, 0.1]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
