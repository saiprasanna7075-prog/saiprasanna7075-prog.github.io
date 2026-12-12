import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project02FallRobot: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const leftArmRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Group | null>(null);
  const torsoRef = useRef<THREE.Group | null>(null);
  const scanRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.rotation.y = Math.sin(t * 0.45) * (active ? 0.65 : 0.35);
    }
    if (torsoRef.current) {
      // Simulate balance recovery / pose tracking sway
      torsoRef.current.rotation.z = active ? Math.sin(t * 2.2) * 0.14 : Math.sin(t * 1.1) * 0.05;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.25 + Math.sin(t * 2.2) * (active ? 0.35 : 0.15);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.25 - Math.sin(t * 2.2) * (active ? 0.35 : 0.15);
    }
    if (scanRingRef.current) {
      scanRingRef.current.position.y = Math.sin(t * 1.8) * 0.95;
    }
  });

  const jointMat = (
    <meshStandardMaterial color={PALETTE.cyan} emissive={PALETTE.cyan} emissiveIntensity={1.3} />
  );
  const armorMat = <meshStandardMaterial color="#181c2c" metalness={0.88} roughness={0.22} />;

  return (
    <group ref={rootRef}>
      <group ref={torsoRef} position={[0, 0.1, 0]}>
        {/* Head & AI Visor */}
        <mesh position={[0, 1.02, 0]}>
          <boxGeometry args={[0.38, 0.36, 0.38]} />
          {armorMat}
        </mesh>
        <mesh position={[0, 1.04, 0.19]}>
          <boxGeometry args={[0.28, 0.1, 0.04]} />
          {jointMat}
        </mesh>

        {/* Torso */}
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.32, 0.22, 0.72, 8]} />
          {armorMat}
        </mesh>
        <mesh position={[0, 0.5, 0.22]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color={PALETTE.purple} emissive={PALETTE.purple} emissiveIntensity={1.5} />
        </mesh>

        {/* Arms + Glowing Shoulder/Elbow Joints */}
        <group ref={leftArmRef} position={[-0.44, 0.68, 0]}>
          <mesh>{<sphereGeometry args={[0.09, 14, 14]} />}{jointMat}</mesh>
          <mesh position={[-0.08, -0.32, 0]}>
            <cylinderGeometry args={[0.06, 0.05, 0.55, 10]} />
            {armorMat}
          </mesh>
          <mesh position={[-0.1, -0.62, 0]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            {jointMat}
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.44, 0.68, 0]}>
          <mesh>{<sphereGeometry args={[0.09, 14, 14]} />}{jointMat}</mesh>
          <mesh position={[0.08, -0.32, 0]}>
            <cylinderGeometry args={[0.06, 0.05, 0.55, 10]} />
            {armorMat}
          </mesh>
          <mesh position={[0.1, -0.62, 0]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            {jointMat}
          </mesh>
        </group>
      </group>

      {/* Pelvis & Legs */}
      <mesh position={[0, -0.1, 0]}>
        <sphereGeometry args={[0.14, 14, 14]} />
        {jointMat}
      </mesh>
      {[-0.2, 0.2].map((lx, i) => (
        <group key={i} position={[lx, -0.58, 0]}>
          <mesh position={[0, 0.28, 0]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            {jointMat}
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.075, 0.065, 0.72, 10]} />
            {armorMat}
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            {jointMat}
          </mesh>
        </group>
      ))}

      {/* Pose-Estimation Volumetric Bounding Box & Scan Ring */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[1.55, 2.35, 1.15]} />
        <meshBasicMaterial color={PALETTE.cyan} wireframe transparent opacity={0.28} />
      </mesh>
      <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.08, 0.025, 12, 64]} />
        <meshBasicMaterial color={PALETTE.purple} transparent opacity={0.85} />
      </mesh>
    </group>
  );
};
