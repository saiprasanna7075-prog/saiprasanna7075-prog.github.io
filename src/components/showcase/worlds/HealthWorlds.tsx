import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HoloPanel3D } from '../HoloPanel3D';
import { PhotorealBackdrop } from '../PhotorealStageLayers';
import { WorldProps } from './AgriAndNeuralWorlds';

/**
 * Project 07 — CareBridge AI
 * Floating 3D glass-and-emerald medical cross + CareBuddy emblem,
 * continuously animated ECG heartbeat waveform ribbon, orbiting smart pill capsules,
 * SOS pulse beacon, and cyan/emerald/gold cinematic lighting.
 */
export const CareBridgeWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const crossRef = useRef<THREE.Group | null>(null);
  const ecgLineRef = useRef<THREE.Line | null>(null);
  const sosRingRef = useRef<THREE.Mesh | null>(null);
  const pillsRef = useRef<THREE.Group | null>(null);

  const ecgPointCount = 90;
  const ecgGeometry = useMemo(() => {
    const positions = new Float32Array(ecgPointCount * 3);
    for (let i = 0; i < ecgPointCount; i++) {
      positions[i * 3] = -2.2 + (i / (ecgPointCount - 1)) * 4.4;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0.85;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const ecgMaterial = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#22C55E', linewidth: 2, toneMapped: false }),
    []
  );

  const ecgLineObject = useMemo(() => new THREE.Line(ecgGeometry, ecgMaterial), [ecgGeometry, ecgMaterial]);

  useEffect(() => {
    return () => {
      ecgGeometry.dispose();
      ecgMaterial.dispose();
    };
  }, [ecgGeometry, ecgMaterial]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crossRef.current && !reducedMotion) {
      crossRef.current.rotation.y = Math.sin(t * 0.6) * 0.35;
      crossRef.current.position.y = 1.25 + Math.sin(t * 1.4) * 0.08;
    }

    if (pillsRef.current && !reducedMotion) {
      pillsRef.current.rotation.y = t * 0.42;
    }

    if (sosRingRef.current && !reducedMotion) {
      const cycle = (t * 0.7) % 1;
      const s = 0.85 + cycle * 1.4;
      sosRingRef.current.scale.set(s, s, 1);
      const mat = sosRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.6;
    }

    // Live animated ECG heartbeat waveform
    const attr = ecgGeometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < ecgPointCount; i++) {
      const nx = i / (ecgPointCount - 1);
      const phase = ((nx * 2.2 - t * 0.55) % 1 + 1) % 1;
      let y = 0;
      if (phase > 0.38 && phase < 0.43) y = 0.14;
      else if (phase >= 0.43 && phase < 0.46) y = -0.18;
      else if (phase >= 0.46 && phase < 0.51) y = 0.68;
      else if (phase >= 0.51 && phase < 0.55) y = -0.26;
      else if (phase >= 0.58 && phase < 0.66) y = 0.18;
      attr.setY(i, 0.32 + (reducedMotion ? y * 0.5 : y));
    }
    attr.needsUpdate = true;
  });

  return (
    <group position={[0.15, -0.45, 0]}>
      <pointLight position={[2.4, 3.8, 3]} intensity={20} color="#22C55E" distance={15} />
      <pointLight position={[-2.2, 2.2, 2.5]} intensity={16} color="#00D9FF" distance={13} />
      <directionalLight position={[5, 8, 4]} intensity={1.8} color="#FFCA55" />

      <PhotorealBackdrop
        imageUrl="/images/carebridge-ai.jpg"
        position={[0.1, 1.5, -3.7]}
        size={[11.4, 6.4]}
        opacity={0.44}
        tint="#cfe2d8"
        reducedMotion={reducedMotion}
      />

      {/* Floor 112 Emergency SOS Ripple Ring */}
      <mesh ref={sosRingRef} position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.24, 48]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.95, 2.02, 64]} />
        <meshBasicMaterial color="#D4AF37" transparent opacity={0.35} />
      </mesh>

      {/* Floating 3D Metallic Gold & Glass Medical Cross */}
      <group ref={crossRef} position={[0, 1.25, 0]}>
        {/* Vertical Glass Bar */}
        <mesh castShadow>
          <boxGeometry args={[0.52, 1.56, 0.28]} />
          <meshPhysicalMaterial
            color="#0b3a34"
            emissive="#22C55E"
            emissiveIntensity={0.34}
            roughness={0.14}
            metalness={0.3}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Horizontal Glass Bar */}
        <mesh castShadow>
          <boxGeometry args={[1.56, 0.52, 0.28]} />
          <meshPhysicalMaterial
            color="#0b3a34"
            emissive="#22C55E"
            emissiveIntensity={0.34}
            roughness={0.14}
            metalness={0.3}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Central Metallic Gold CareBuddy Core Disc */}
        <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.08, 24]} />
          <meshStandardMaterial color="#D4AF37" emissive="#FFCA55" emissiveIntensity={0.42} metalness={0.92} roughness={0.16} />
        </mesh>
      </group>

      {/* Orbiting Smart Medicine Reminder Capsules */}
      <group ref={pillsRef} position={[0, 1.2, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(ang) * 1.65, Math.sin(ang * 2) * 0.28, Math.sin(ang) * 1.65]}>
              <mesh rotation={[0.4, ang, 0.6]}>
                <capsuleGeometry args={[0.07, 0.16, 8, 12]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? '#00D9FF' : '#FFCA55'}
                  emissive={i % 2 === 0 ? '#00D9FF' : '#D4AF37'}
                  emissiveIntensity={0.35}
                  metalness={0.65}
                  roughness={0.2}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Animated ECG Heartbeat Waveform */}
      <primitive ref={ecgLineRef} object={ecgLineObject} />

      <HoloPanel3D
        position={[-1.42, 2.02, 0.52]}
        rotation={[0, 0.24, 0]}
        eyebrow="CAREMATE VOICE AI"
        title="3D CareBuddy · 6 Languages"
        detail="EN, TE, TA, HI, ML & KN elder-friendly WCAG 2.2 AA care"
        badge="LIVE PWA"
        accent="#22C55E"
        width={1.64}
        height={0.74}
        phaseOffset={0.3}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.52, 1.52, 0.55]}
        rotation={[0, -0.24, 0]}
        eyebrow="IST REMINDERS + SOS"
        title="Asia/Kolkata + 112 Escalation"
        detail="DPDP-aligned consent, 48h family links & offline SOS"
        badge="INR ₹0 FREE"
        width={1.64}
        height={0.74}
        phaseOffset={1.7}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

/**
 * Project 08 — MediConnect 2.0
 * Floating translucent glass QR Health Passport Shield (MC-YYYY-XXXXX),
 * synchronized mobile-to-hospital nodes, and PAN-India constellation arcs.
 */
export const MediConnectWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const passportRef = useRef<THREE.Group | null>(null);
  const netRef = useRef<THREE.Group | null>(null);
  const syncOrbRef = useRef<THREE.Mesh | null>(null);

  // Deterministic 5x5 QR-matrix extruded gold relief blocks
  const qrCells = useMemo(() => {
    const blocks: Array<[number, number]> = [];
    const matrix = [
      [1, 1, 0, 1, 1],
      [1, 0, 1, 0, 1],
      [0, 1, 1, 1, 0],
      [1, 0, 1, 0, 1],
      [1, 1, 0, 1, 1]
    ];
    matrix.forEach((row, r) => {
      row.forEach((val, c) => {
        if (val) blocks.push([(c - 2) * 0.16, (2 - r) * 0.16]);
      });
    });
    return blocks;
  }, []);

  const networkNodes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const ang = (i / 10) * Math.PI * 2;
        const rad = 2.05 + (i % 2) * 0.35;
        return [Math.cos(ang) * rad, 0.25 + Math.sin(ang * 2) * 0.35, Math.sin(ang) * rad] as [
          number,
          number,
          number
        ];
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (passportRef.current && !reducedMotion) {
      passportRef.current.rotation.y = Math.sin(t * 0.48) * 0.32;
      passportRef.current.position.y = 1.25 + Math.sin(t * 1.2) * 0.08;
    }
    if (netRef.current && !reducedMotion) {
      netRef.current.rotation.y = t * 0.22;
    }
    if (syncOrbRef.current && !reducedMotion) {
      const ang = t * 1.6;
      syncOrbRef.current.position.set(Math.cos(ang) * 1.55, 1.15 + Math.sin(ang * 2) * 0.2, Math.sin(ang) * 1.55);
    }
  });

  return (
    <group position={[0.15, -0.45, 0]}>
      <pointLight position={[2.2, 3.8, 3]} intensity={18} color="#00D9FF" distance={15} />
      <pointLight position={[-2.2, 2.2, 2.5]} intensity={14} color="#FFCA55" distance={12} />

      <PhotorealBackdrop
        imageUrl="/images/mediconnect.jpg"
        position={[0.1, 1.5, -3.7]}
        size={[11.4, 6.4]}
        opacity={0.44}
        tint="#c5dce6"
        reducedMotion={reducedMotion}
      />

      {/* Central Translucent Glass QR Health Passport Shield */}
      <group ref={passportRef} position={[0, 1.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.38, 1.72, 0.14]} />
          <meshPhysicalMaterial
            color="#072230"
            roughness={0.1}
            metalness={0.28}
            transparent
            opacity={0.78}
          />
        </mesh>
        {/* Gold Rim Frame */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.46, 1.8, 0.06]} />
          <meshStandardMaterial color="#D4AF37" emissive="#FFCA55" emissiveIntensity={0.25} metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Extruded 3D QR Matrix Relief */}
        {qrCells.map(([qx, qy], idx) => (
          <mesh key={idx} position={[qx, qy + 0.12, 0.09]}>
            <boxGeometry args={[0.11, 0.11, 0.04]} />
            <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={0.55} metalness={0.6} roughness={0.2} />
          </mesh>
        ))}
        {/* Gold ID Strip */}
        <mesh position={[0, -0.58, 0.09]}>
          <boxGeometry args={[0.92, 0.12, 0.03]} />
          <meshStandardMaterial color="#FFCA55" emissive="#D4AF37" emissiveIntensity={0.5} metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      {/* PAN-India Hospital Directory Constellation Ring */}
      <group ref={netRef} position={[0, 0.85, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.1, 0.018, 8, 64]} />
          <meshBasicMaterial color="#00D9FF" transparent opacity={0.45} />
        </mesh>
        {networkNodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#00D9FF' : '#FFCA55'}
              emissive={idx % 2 === 0 ? '#00D9FF' : '#D4AF37'}
              emissiveIntensity={0.55}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Live Neon Postgres Sync Beacon Orb */}
      <mesh ref={syncOrbRef} position={[1.55, 1.15, 0]}>
        <sphereGeometry args={[0.09, 14, 14]} />
        <meshBasicMaterial color="#22C55E" toneMapped={false} />
      </mesh>

      <HoloPanel3D
        position={[-1.42, 2.02, 0.52]}
        rotation={[0, 0.24, 0]}
        eyebrow="PAN-INDIA NETWORK"
        title="4,416+ Hospitals Directory"
        detail="Across 26 States & UTs with live Nominatim & Maps routing"
        badge="VERIFIED DIR"
        width={1.64}
        height={0.74}
        phaseOffset={0.3}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.52, 1.5, 0.55]}
        rotation={[0, -0.24, 0]}
        eyebrow="NEON POSTGRES SYNC"
        title="MC-ID + Zero-Trust QR"
        detail="6s consent polling, scrypt auth & audited Break-Glass"
        badge="LIVE CLOUD APP"
        width={1.64}
        height={0.74}
        phaseOffset={1.8}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};
