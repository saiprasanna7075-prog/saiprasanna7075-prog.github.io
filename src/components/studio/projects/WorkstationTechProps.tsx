import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioTexturePack } from '../studioTextures';

interface WorkstationTechProps {
  textures: StudioTexturePack;
  activeStop: number;
  hoveredStop: number | null;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop: (stopIdx: number | null) => void;
}

export const WorkstationTechProps: React.FC<WorkstationTechProps> = ({
  textures,
  activeStop,
  hoveredStop,
  onSelectStop,
  onHoverStop
}) => {
  const macLidRef = useRef<THREE.Group | null>(null);
  const macScreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const monitorScreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const phoneRef = useRef<THREE.Group | null>(null);
  const phoneScreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // MacBook lid slightly leans open toward viewer when active
    if (macLidRef.current) {
      const targetRot = activeStop === 6 ? -0.14 : -0.22;
      macLidRef.current.rotation.x = THREE.MathUtils.lerp(macLidRef.current.rotation.x, targetRot, dt * 4);
    }
    if (macScreenMatRef.current) {
      const targetI = activeStop === 6 || hoveredStop === 6 ? 1.38 : 0.85;
      macScreenMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        macScreenMatRef.current.emissiveIntensity,
        targetI,
        dt * 5
      );
    }
    if (monitorScreenMatRef.current) {
      const targetI = activeStop === 2 || hoveredStop === 2 ? 1.36 : 0.82;
      monitorScreenMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        monitorScreenMatRef.current.emissiveIntensity,
        targetI,
        dt * 5
      );
    }
    if (phoneRef.current) {
      const targetRotY = activeStop === 8 ? 0.55 : 0.3;
      const targetLift = activeStop === 8 ? 0.04 : 0;
      phoneRef.current.rotation.y = THREE.MathUtils.lerp(phoneRef.current.rotation.y, targetRotY, dt * 4);
      phoneRef.current.position.y = THREE.MathUtils.lerp(phoneRef.current.position.y, 0.165 + targetLift, dt * 4);
    }
    if (phoneScreenMatRef.current) {
      const targetI = activeStop === 8 ? 1.35 : hoveredStop === 8 ? 1.05 : 0.58;
      phoneScreenMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        phoneScreenMatRef.current.emissiveIntensity,
        targetI,
        dt * 5
      );
    }
  });

  return (
    <group name="LeftWorkstationProjects" position={[-2.24, 1.015, -0.02]}>
      {/* === PROJECT 02: NEUROML STUDIO 27" APPLE STUDIO DISPLAY === */}
      <group
        position={[-0.14, 0, -0.62]}
        rotation={[0, Math.PI / 2 - 0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(2);
        }}
        onPointerOver={() => onHoverStop(2)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Anodized Aluminum Foot & L-Arm Stand */}
        <mesh position={[0, 0.008, 0]} castShadow>
          <boxGeometry args={[0.28, 0.016, 0.22]} />
          <meshStandardMaterial color="#b4b9c4" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.18, -0.07]} rotation={[0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.075, 0.34, 0.022]} />
          <meshStandardMaterial color="#aeb4bf" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* 27" Slim Display Enclosure & Thin Black Bezels */}
        <group position={[0, 0.42, 0.01]}>
          <mesh castShadow>
            <boxGeometry args={[0.96, 0.58, 0.026]} />
            <meshStandardMaterial color="#aeb4bf" metalness={0.82} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.92, 0.54]} />
            <meshStandardMaterial color="#0b0c10" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.016]}>
            <planeGeometry args={[0.88, 0.5]} />
            <meshStandardMaterial
              ref={monitorScreenMatRef}
              map={textures.neuromlScreen}
              emissive="#ffffff"
              emissiveMap={textures.neuromlScreen}
              emissiveIntensity={0.82}
              roughness={0.14}
            />
          </mesh>
        </group>
      </group>

      {/* === PROJECT 06: 16" SPACE BLACK APPLE MACBOOK PRO (AI ANSWER AUDITOR) === */}
      <group
        position={[0.04, 0, 0.14]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(6);
        }}
        onPointerOver={() => onHoverStop(6)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Space Black Unibody Base + Feet + USB-C Side Slots */}
        <mesh position={[0, 0.014, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.024, 0.46]} />
          <meshStandardMaterial color="#23252c" metalness={0.78} roughness={0.24} />
        </mesh>
        {[-0.331, 0.331].map((sx, si) => (
          <mesh key={si} position={[sx, 0.015, 0.02]}>
            <boxGeometry args={[0.004, 0.008, 0.075]} />
            <meshStandardMaterial color="#0d0e12" />
          </mesh>
        ))}

        {/* Recessed Keyboard Well & Keycaps Grid */}
        <mesh position={[0, 0.027, 0.01]}>
          <planeGeometry args={[0.52, 0.21]} />
          <meshStandardMaterial color="#121318" roughness={0.5} />
        </mesh>
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} position={[0, 0.028, -0.065 + row * 0.046]}>
            <boxGeometry args={[0.48, 0.004, 0.028]} />
            <meshStandardMaterial color="#1d1f26" roughness={0.42} />
          </mesh>
        ))}

        {/* Large Force-Touch Glass Trackpad */}
        <mesh position={[0, 0.0275, 0.195]}>
          <planeGeometry args={[0.24, 0.14]} />
          <meshStandardMaterial color="#2b2d36" metalness={0.55} roughness={0.2} />
        </mesh>

        {/* Speaker Grille Strips */}
        {[-0.295, 0.295].map((gx, gi) => (
          <mesh key={gi} position={[gx, 0.0275, 0.01]}>
            <planeGeometry args={[0.038, 0.2]} />
            <meshStandardMaterial color="#17181d" roughness={0.85} />
          </mesh>
        ))}

        {/* Lid Hinge & Open 16" Retina Display with Camera Notch */}
        <mesh position={[0, 0.024, -0.145]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.44, 12]} />
          <meshStandardMaterial color="#15161b" metalness={0.7} />
        </mesh>
        <group ref={macLidRef} position={[0, 0.23, -0.145]} rotation={[-0.22, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.66, 0.44, 0.018]} />
            <meshStandardMaterial color="#23252c" metalness={0.78} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[0.635, 0.415]} />
            <meshStandardMaterial color="#090a0d" />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.61, 0.39]} />
            <meshStandardMaterial
              ref={macScreenMatRef}
              map={textures.macbookAudit}
              emissive="#ffffff"
              emissiveMap={textures.macbookAudit}
              emissiveIntensity={0.85}
              roughness={0.14}
            />
          </mesh>
          {/* MacBook Display Camera Notch */}
          <mesh position={[0, 0.19, 0.014]}>
            <boxGeometry args={[0.075, 0.018, 0.004]} />
            <meshStandardMaterial color="#07080a" />
          </mesh>
        </group>
      </group>

      {/* === PROJECT 08: MEDICONNECT 2.0 FLAGSHIP SMARTPHONE ON CHARGING STAND === */}
      <group
        position={[0.06, 0, 0.72]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(8);
        }}
        onPointerOver={() => onHoverStop(8)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Weighted Aluminum Charging Stand */}
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.072, 0.08, 0.02, 20]} />
          <meshStandardMaterial color="#252730" metalness={0.75} roughness={0.26} />
        </mesh>
        <mesh position={[-0.03, 0.08, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.022, 0.15, 0.04]} />
          <meshStandardMaterial color="#8e94a0" metalness={0.8} roughness={0.24} />
        </mesh>

        {/* Flagship OLED Phone */}
        <group ref={phoneRef} position={[0, 0.165, 0]} rotation={[-0.18, Math.PI / 2 - 0.15, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.135, 0.255, 0.018]} />
            <meshStandardMaterial color="#2e313a" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.122, 0.24]} />
            <meshStandardMaterial
              ref={phoneScreenMatRef}
              map={textures.phoneScreen}
              emissive="#ffffff"
              emissiveMap={textures.phoneScreen}
              emissiveIntensity={0.62}
              roughness={0.12}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
