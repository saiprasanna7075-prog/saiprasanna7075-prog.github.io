import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HoloPanel3D } from '../HoloPanel3D';
import { PhotorealBackdrop } from '../PhotorealStageLayers';
import { WorldProps } from './AgriAndNeuralWorlds';

/**
 * Project 05 — Hostel Management System
 * Multi-wing 3D architectural campus dormitory with glowing warm residential windows,
 * glass skybridge, courtyard data links representing Prisma 3NF allocation & SRS v1.1.
 */
export const HostelWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const campusRef = useRef<THREE.Group | null>(null);
  const pulseRingRef = useRef<THREE.Mesh | null>(null);

  const windowCoords = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; lit: boolean }> = [];
    // West Wing & East Wing windows
    [-1.45, 1.45].forEach((wingX, wi) => {
      for (let floor = 0; floor < 4; floor++) {
        for (let bay = -1; bay <= 1; bay++) {
          items.push({
            x: wingX + bay * 0.36,
            y: 0.48 + floor * 0.46,
            z: 0.69,
            lit: (floor + bay + wi) % 2 === 0
          });
        }
      }
    });
    return items;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (campusRef.current && !reducedMotion) {
      campusRef.current.rotation.y = Math.sin(t * 0.25) * 0.22;
    }
    if (pulseRingRef.current && !reducedMotion) {
      const s = 1 + Math.sin(t * 2) * 0.06;
      pulseRingRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[0.15, -0.6, 0]}>
      <directionalLight position={[6, 8, 5]} intensity={2.1} color="#FFCA55" castShadow />
      <pointLight position={[0, 2.2, 2.8]} intensity={14} color="#00D9FF" distance={13} />

      <PhotorealBackdrop
        imageUrl="/images/hostel-management-system.jpg"
        position={[0.1, 1.65, -3.7]}
        size={[11.4, 6.4]}
        opacity={0.48}
        tint="#d8cfbe"
        reducedMotion={reducedMotion}
      />

      <group ref={campusRef}>
        {/* Architectural Grounds Plinth + Cyan Perimeter Trace */}
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[4.6, 0.1, 2.7]} />
          <meshStandardMaterial color="#0b1822" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh ref={pulseRingRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.95, 2.02, 48]} />
          <meshBasicMaterial color="#00D9FF" transparent opacity={0.45} />
        </mesh>

        {/* West & East Residential Wings */}
        {[-1.45, 1.45].map((wx, idx) => (
          <group key={idx} position={[wx, 0, 0]}>
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.38, 2.1, 1.34]} />
              <meshStandardMaterial color="#122431" metalness={0.62} roughness={0.28} />
            </mesh>
            {/* Golden Rooftop Trim & Solar Array */}
            <mesh position={[0, 2.23, 0]}>
              <boxGeometry args={[1.44, 0.07, 1.4]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 2.34, 0]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[0.96, 0.04, 0.72]} />
              <meshStandardMaterial color="#082838" emissive="#00D9FF" emissiveIntensity={0.22} metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* Translucent Glass Skybridge & Central Lobby */}
        <mesh position={[0, 1.42, 0]} castShadow>
          <boxGeometry args={[1.65, 0.54, 0.78]} />
          <meshPhysicalMaterial
            color="#00D9FF"
            transparent
            opacity={0.32}
            roughness={0.12}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[1.25, 0.72, 0.92]} />
          <meshStandardMaterial color="#0e202d" metalness={0.65} roughness={0.3} />
        </mesh>

        {/* Illuminated Warm Hostel Rooms */}
        {windowCoords.map((w, idx) => (
          <mesh key={idx} position={[w.x, w.y, w.z]}>
            <planeGeometry args={[0.24, 0.28]} />
            <meshBasicMaterial color={w.lit ? '#FFCA55' : '#00D9FF'} transparent opacity={w.lit ? 0.9 : 0.35} toneMapped={false} />
          </mesh>
        ))}
      </group>

      <HoloPanel3D
        position={[-1.42, 2.32, 0.55]}
        rotation={[0, 0.24, 0]}
        eyebrow="SRS V1.1 VERIFIED"
        title="20/20 Requirements · 114 Tests"
        detail="84% test coverage across concurrency-safe room allocation"
        badge="114/114 VITEST"
        width={1.64}
        height={0.74}
        phaseOffset={0.3}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.52, 1.5, 0.65]}
        rotation={[0, -0.24, 0]}
        eyebrow="FULL-STACK ARCHITECTURE"
        title="Next.js 14 + Prisma + Neon"
        detail="3NF PostgreSQL schema, Ctrl+K palette & 10 live reports"
        badge="24/7 LIVE"
        width={1.64}
        height={0.74}
        phaseOffset={1.6}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

/**
 * Project 06 — AI Answer Auditor
 * Rotating crystal verification core with nested golden gyroscopic rings,
 * orbiting translucent document claim shards, and a vertical cyan audit laser.
 */
export const AuditorWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const coreRef = useRef<THREE.Mesh | null>(null);
  const ring1Ref = useRef<THREE.Mesh | null>(null);
  const ring2Ref = useRef<THREE.Mesh | null>(null);
  const docsRef = useRef<THREE.Group | null>(null);
  const beamRef = useRef<THREE.Mesh | null>(null);

  const docAngles = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!reducedMotion) {
      if (coreRef.current) {
        coreRef.current.rotation.y = t * 0.55;
        coreRef.current.rotation.x = Math.sin(t * 0.4) * 0.25;
      }
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z = t * 0.6;
        ring1Ref.current.rotation.x = Math.PI / 3;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.y = -t * 0.72;
        ring2Ref.current.rotation.z = Math.PI / 4;
      }
      if (docsRef.current) {
        docsRef.current.rotation.y = t * 0.34;
      }
      if (beamRef.current) {
        beamRef.current.position.y = 0.8 + Math.sin(t * 2.1) * 0.65;
      }
    }
  });

  return (
    <group position={[0.15, -0.35, 0]}>
      <pointLight position={[2.2, 3.6, 3]} intensity={18} color="#00D9FF" distance={14} />
      <pointLight position={[-2, 1.5, 2]} intensity={14} color="#FFCA55" distance={12} />

      <PhotorealBackdrop
        imageUrl="/images/ai-answer-auditor.jpg"
        position={[0.1, 1.4, -3.7]}
        size={[11.4, 6.4]}
        opacity={0.46}
        tint="#bfd9d0"
        reducedMotion={reducedMotion}
      />

      {/* Central Verification Octahedral Crystal Core */}
      <mesh ref={coreRef} position={[0, 1.05, 0]}>
        <octahedronGeometry args={[0.72, 1]} />
        <meshPhysicalMaterial
          color="#082e3d"
          emissive="#00D9FF"
          emissiveIntensity={0.32}
          roughness={0.08}
          metalness={0.35}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Counter-Rotating Gold & Cyan Gyroscopic Audit Rings */}
      <mesh ref={ring1Ref} position={[0, 1.05, 0]}>
        <torusGeometry args={[1.18, 0.032, 12, 64]} />
        <meshStandardMaterial color="#D4AF37" emissive="#FFCA55" emissiveIntensity={0.35} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 1.05, 0]}>
        <torusGeometry args={[1.42, 0.024, 12, 64]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.7} toneMapped={false} />
      </mesh>

      {/* Sweeping Horizontal Cyan Verification Laser */}
      <mesh ref={beamRef} position={[0, 1.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 1.02, 48]} />
        <meshBasicMaterial color="#22C55E" transparent opacity={0.65} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Orbiting Floating AI Claim Document Shards */}
      <group ref={docsRef} position={[0, 1.05, 0]}>
        {docAngles.map((ang, idx) => {
          const rad = 1.95;
          const x = Math.cos(ang) * rad;
          const z = Math.sin(ang) * rad;
          const y = Math.sin(ang * 2) * 0.32;
          const verified = idx % 2 === 0;
          return (
            <group key={idx} position={[x, y, z]} rotation={[0, -ang + Math.PI / 2, 0]}>
              <mesh>
                <boxGeometry args={[0.48, 0.64, 0.03]} />
                <meshPhysicalMaterial
                  color="#0a1e29"
                  transparent
                  opacity={0.72}
                  roughness={0.15}
                  metalness={0.3}
                />
              </mesh>
              <mesh position={[0, 0.16, 0.02]}>
                <planeGeometry args={[0.32, 0.05]} />
                <meshBasicMaterial color={verified ? '#22C55E' : '#00D9FF'} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.02, 0.02]}>
                <planeGeometry args={[0.34, 0.03]} />
                <meshBasicMaterial color="#D4AF37" toneMapped={false} />
              </mesh>
              <mesh position={[0, -0.1, 0.02]}>
                <planeGeometry args={[0.26, 0.03]} />
                <meshBasicMaterial color="#A8B2BA" transparent opacity={0.65} />
              </mesh>
            </group>
          );
        })}
      </group>

      <HoloPanel3D
        position={[-1.42, 2.32, 0.5]}
        rotation={[0, 0.24, 0]}
        eyebrow="4-STAGE AUDIT PIPELINE"
        title="Chrome & Edge Manifest V3"
        detail="Live Verdict Pills + 0–100 Accuracy Score inside AI chats"
        badge="GEMINI 2.5 FLASH"
        width={1.64}
        height={0.74}
        phaseOffset={0.4}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.52, 1.5, 0.55]}
        rotation={[0, -0.24, 0]}
        eyebrow="WEB + CODE SANDBOX"
        title="FastAPI + DuckDuckGo + AST"
        detail="Grounded atomic claims paired with isolated python -I execution"
        badge="EXTENSION + API"
        width={1.64}
        height={0.74}
        phaseOffset={1.9}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};
