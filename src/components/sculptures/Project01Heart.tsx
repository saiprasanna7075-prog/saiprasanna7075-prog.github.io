import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project01Heart: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const heartRef = useRef<THREE.Group | null>(null);
  const ecgRef = useRef<THREE.Line | null>(null);
  const svdRefs = useRef<Array<THREE.Mesh | null>>([]);

  const ecgLine = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const total = 80;
    for (let i = 0; i < total; i++) {
      const x = (i / (total - 1) - 0.5) * 2.5;
      const phase = (i / total) * Math.PI * 4;
      const p = Math.sin(phase) * 0.04;
      const qrs = Math.exp(-Math.pow((i % 40) - 20, 2) / 2.2) * 0.45 - Math.exp(-Math.pow((i % 40) - 18, 2) / 1.5) * 0.12;
      const tWave = Math.exp(-Math.pow((i % 40) - 27, 2) / 6) * 0.1;
      pts.push(new THREE.Vector3(x, p + qrs + tWave, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: PALETTE.cyan });
    return new THREE.Line(geo, mat);
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (heartRef.current) {
      if (!reducedMotion) {
        const beat = 1 + Math.pow(Math.max(0, Math.sin(t * (active ? 4.4 : 2.9))), 6) * 0.12;
        heartRef.current.scale.setScalar(beat);
        heartRef.current.rotation.y = t * (active ? 0.55 : 0.25);
      }
    }
    if (ecgRef.current && !reducedMotion) {
      ecgRef.current.position.y = -0.95 + Math.sin(t * 2) * 0.03;
    }
    svdRefs.current.forEach((mesh, idx) => {
      if (!mesh || reducedMotion) return;
      const baseH = Math.max(0.15, 0.9 - idx * 0.14);
      const pulse = active ? 1 + Math.sin(t * 4 + idx) * 0.22 : 1;
      mesh.scale.y = baseH * pulse;
    });
  });

  return (
    <group>
      {/* Transparent Glass Display Chamber */}
      <mesh>
        <cylinderGeometry args={[1.38, 1.38, 2.55, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#b8f2ff"
          transparent
          opacity={0.14}
          roughness={0.08}
          metalness={0.05}
          transmission={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[1.42, 1.42, 0.08, 32]} />
        <meshStandardMaterial color="#181c2e" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Anatomical Chambered Heart */}
      <group ref={heartRef} position={[0, 0.15, 0]}>
        {/* Left & Right Ventricle Lobes */}
        <mesh position={[-0.18, -0.05, 0]} rotation={[0.1, 0, 0.28]} scale={[0.85, 1.15, 0.8]}>
          <sphereGeometry args={[0.46, 28, 28]} />
          <meshPhysicalMaterial color="#b91c1c" emissive="#450a0a" roughness={0.32} clearcoat={0.75} />
        </mesh>
        <mesh position={[0.2, 0.02, 0.05]} rotation={[-0.1, 0, -0.22]} scale={[0.8, 1.05, 0.78]}>
          <sphereGeometry args={[0.42, 28, 28]} />
          <meshPhysicalMaterial color="#dc2626" emissive="#7f1d1d" roughness={0.32} clearcoat={0.75} />
        </mesh>
        {/* Apex */}
        <mesh position={[0.04, -0.42, 0.04]} rotation={[0, 0, -0.15]}>
          <coneGeometry args={[0.36, 0.62, 24]} />
          <meshPhysicalMaterial color="#991b1b" roughness={0.35} clearcoat={0.65} />
        </mesh>
        {/* Aorta Arch & Vessels */}
        <mesh position={[0.02, 0.54, 0]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.24, 0.09, 14, 28, Math.PI]} />
          <meshPhysicalMaterial color="#ef4444" roughness={0.3} clearcoat={0.7} />
        </mesh>
        <mesh position={[-0.18, 0.52, -0.08]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.075, 0.085, 0.42, 16]} />
          <meshPhysicalMaterial color="#2563eb" roughness={0.35} clearcoat={0.6} />
        </mesh>
        {/* Holographic Signal Rings */}
        <mesh rotation={[Math.PI / 2.2, 0.3, 0]}>
          <torusGeometry args={[0.82, 0.015, 8, 64]} />
          <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.75} />
        </mesh>
      </group>

      {/* Live 3D ECG Waveform */}
      <primitive ref={ecgRef} object={ecgLine} position={[0, -0.95, 0.75]} />

      {/* SVD Singular Value Matrix Bars */}
      <group position={[-0.65, -1.15, -0.75]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              svdRefs.current[i] = el;
            }}
            position={[i * 0.32, 0.35, 0]}
          >
            <boxGeometry args={[0.14, 0.7, 0.14]} />
            <meshStandardMaterial
              color={i < 2 ? PALETTE.cyan : PALETTE.purple}
              emissive={i < 2 ? PALETTE.cyan : PALETTE.purple}
              emissiveIntensity={0.8}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
