import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DriveControlsInput } from '../../three/IsometricRoomCanvas';
import { StudioTexturePack } from '../studioTextures';

interface AgriShieldDronePadProps {
  textures: StudioTexturePack;
  activeStop: number;
  hoveredStop: number | null;
  isControllingDrone: boolean;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  keysPressed: React.MutableRefObject<Record<string, boolean>>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop: (stopIdx: number | null) => void;
  onDronePose?: (pos: THREE.Vector3) => void;
}

const PAD_X = -1.45;
const PAD_Z = 1.85;
const LANDED_Y = 0.22;

export const AgriShieldDronePad: React.FC<AgriShieldDronePadProps> = ({
  textures,
  activeStop,
  hoveredStop,
  isControllingDrone,
  driveInputRef,
  keysPressed,
  reducedMotion,
  onSelectStop,
  onHoverStop,
  onDronePose
}) => {
  const droneRef = useRef<THREE.Group | null>(null);
  const gimbalRef = useRef<THREE.Group | null>(null);
  const scanMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const groundRingRef = useRef<THREE.Group | null>(null);
  const rotorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const navLedRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const stateRef = useRef({
    x: PAD_X,
    y: LANDED_Y,
    z: PAD_Z,
    yaw: 0.42,
    pitch: 0,
    roll: 0,
    rotorRpm: 0,
    scanPulse: 0,
    lastScanTrigger: 0
  });

  const isSelected = activeStop === 1;
  const isHovered = hoveredStop === 1;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const s = stateRef.current;

    if (isControllingDrone) {
      const k = keysPressed.current;
      const ext = driveInputRef.current;
      const forward =
        (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) + ext.forward;
      const turn =
        (k['a'] || k['arrowleft'] ? 1 : 0) - (k['d'] || k['arrowright'] ? 1 : 0) + ext.turn;
      const ascend = (k['e'] || k[' '] ? 1 : 0) - (k['q'] || k['shift'] ? 1 : 0) + ext.ascend;

      s.yaw += turn * dt * 2.6;
      const speed = 2.6 * forward * dt;

      // Stay safely inside room walls and clear of desk/hostel table heights
      s.x = THREE.MathUtils.clamp(s.x + Math.sin(s.yaw) * speed, -2.55, 2.55);
      s.z = THREE.MathUtils.clamp(s.z + Math.cos(s.yaw) * speed, -2.35, 2.55);
      s.y = THREE.MathUtils.clamp(s.y + ascend * dt * 1.9, LANDED_Y, 3.05);

      // Gentle collision deflection away from left workstation block when low
      if (s.x < -1.45 && s.z < 1.35 && s.z > -1.35 && s.y < 1.25) {
        s.x = -1.45;
      }

      s.pitch = THREE.MathUtils.lerp(s.pitch, forward * 0.2, dt * 8);
      s.roll = THREE.MathUtils.lerp(s.roll, -turn * 0.24, dt * 8);
      s.rotorRpm = THREE.MathUtils.lerp(s.rotorRpm, 34, dt * 5);

      if (k['f'] || ext.scanTrigger !== s.lastScanTrigger) {
        s.scanPulse = 1.0;
        s.lastScanTrigger = ext.scanTrigger;
      }
    } else if (isSelected) {
      // Lift smoothly off landing pad & stabilize in air when AgriShield stop is selected
      s.x = THREE.MathUtils.lerp(s.x, PAD_X, dt * 2.8);
      s.z = THREE.MathUtils.lerp(s.z, PAD_Z, dt * 2.8);
      s.y = THREE.MathUtils.lerp(s.y, 0.94 + (reducedMotion ? 0 : Math.sin(t * 2.1) * 0.045), dt * 2.8);
      s.yaw = THREE.MathUtils.lerp(s.yaw, 0.55 + (reducedMotion ? 0 : Math.sin(t * 0.45) * 0.14), dt * 2.5);
      s.pitch = THREE.MathUtils.lerp(s.pitch, 0.04, dt * 4);
      s.roll = THREE.MathUtils.lerp(s.roll, 0, dt * 4);
      s.rotorRpm = THREE.MathUtils.lerp(s.rotorRpm, 26, dt * 4);
    } else {
      // Auto-land cleanly back onto pad when returning to room
      s.x = THREE.MathUtils.lerp(s.x, PAD_X, dt * 3.0);
      s.z = THREE.MathUtils.lerp(s.z, PAD_Z, dt * 3.0);
      s.y = THREE.MathUtils.lerp(s.y, LANDED_Y, dt * 3.0);
      s.yaw = THREE.MathUtils.lerp(s.yaw, 0.42, dt * 2.5);
      s.pitch = THREE.MathUtils.lerp(s.pitch, 0, dt * 5);
      s.roll = THREE.MathUtils.lerp(s.roll, 0, dt * 5);
      s.rotorRpm = THREE.MathUtils.lerp(s.rotorRpm, isHovered ? 7.5 : 0, dt * 3.5);
    }

    if (s.scanPulse > 0) {
      s.scanPulse = Math.max(0, s.scanPulse - dt * 0.85);
    }

    if (droneRef.current) {
      droneRef.current.position.set(s.x, s.y, s.z);
      droneRef.current.rotation.set(s.pitch, s.yaw, s.roll);
      onDronePose?.(droneRef.current.position);
    }

    if (!reducedMotion) {
      rotorRefs.current.forEach((r) => {
        if (r && s.rotorRpm > 0.05) r.rotation.y += dt * s.rotorRpm;
      });
      if (gimbalRef.current) {
        gimbalRef.current.rotation.y = isHovered ? 0.35 : Math.sin(t * 0.7) * 0.25;
      }
      if (navLedRef.current) {
        const blink = isSelected || isControllingDrone ? 1.8 : 0.4 + Math.max(0, Math.sin(t * 3.5)) * 1.1;
        navLedRef.current.emissiveIntensity = blink;
      }
    }

    if (groundRingRef.current) {
      groundRingRef.current.position.set(s.x, 0.032, s.z);
      const visible = s.y > LANDED_Y + 0.08 || s.scanPulse > 0.05;
      groundRingRef.current.visible = visible;
      const sc = 1 + s.scanPulse * 0.55;
      groundRingRef.current.scale.set(sc, 1, sc);
    }
    if (scanMatRef.current) {
      scanMatRef.current.opacity =
        s.y > LANDED_Y + 0.12 ? 0.14 + s.scanPulse * 0.32 : 0;
    }
  });

  return (
    <group name="Project01_AgriShieldAI">
      {/* Dark Landing Pad with Orange Telemetry Markings */}
      <group
        position={[PAD_X, 0.018, PAD_Z]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => onHoverStop(1)}
        onPointerOut={() => onHoverStop(null)}
      >
        <mesh receiveShadow castShadow>
          <boxGeometry args={[1.38, 0.036, 1.38]} />
          <meshStandardMaterial color="#18191e" roughness={0.65} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.32, 1.32]} />
          <meshStandardMaterial
            map={textures.dronePad}
            emissive="#f47738"
            emissiveIntensity={isHovered || isSelected ? 0.35 : 0.08}
            roughness={0.55}
          />
        </mesh>
      </group>

      {/* Dynamic Floor Scan Halo while Airborne */}
      <group ref={groundRingRef} position={[PAD_X, 0.032, PAD_Z]} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.31, 28]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.52} />
        </mesh>
      </group>

      {/* Realistic Carbon-Fiber Surveillance Drone */}
      <group
        ref={droneRef}
        position={[PAD_X, LANDED_Y, PAD_Z]}
        rotation={[0, 0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => onHoverStop(1)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Fuselage Chassis & Upper Battery Pack */}
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.085, 0.44]} />
          <meshStandardMaterial color="#2c2f38" metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.055, -0.04]} castShadow>
          <boxGeometry args={[0.19, 0.042, 0.24]} />
          <meshStandardMaterial color="#1d1e24" metalness={0.4} roughness={0.42} />
        </mesh>

        {/* Camera Gimbal & Multi-Spectral Optical Lens */}
        <group ref={gimbalRef} position={[0, -0.058, 0.16]}>
          <mesh castShadow>
            <sphereGeometry args={[0.048, 16, 16]} />
            <meshStandardMaterial color="#18191e" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.028, 0.024, 16]} />
            <meshPhysicalMaterial color="#112233" metalness={0.9} roughness={0.08} clearcoat={1} />
          </mesh>
        </group>

        {/* Navigation Status LED */}
        <mesh position={[0, 0.045, 0.22]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial
            ref={navLedRef}
            color="#f47738"
            emissive="#f47738"
            emissiveIntensity={0.8}
          />
        </mesh>

        {/* Landing Gear Skids */}
        {[-0.14, 0.14].map((sx, si) => (
          <group key={si} position={[sx, -0.1, 0]}>
            <mesh position={[0, 0.04, 0.1]} rotation={[0, 0, si === 0 ? 0.25 : -0.25]}>
              <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
              <meshStandardMaterial color="#24262e" metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.04, -0.1]} rotation={[0, 0, si === 0 ? 0.25 : -0.25]}>
              <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
              <meshStandardMaterial color="#24262e" metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.009, 0.009, 0.36, 8]} />
              <meshStandardMaterial color="#24262e" metalness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Four Carbon Arms, Brushless Motors & Dual-Blade Rotors */}
        {[
          { arm: [-0.2, 0.01, -0.2], rotY: Math.PI / 4, motor: [-0.32, 0.035, -0.32] },
          { arm: [0.2, 0.01, -0.2], rotY: -Math.PI / 4, motor: [0.32, 0.035, -0.32] },
          { arm: [-0.2, 0.01, 0.2], rotY: -Math.PI / 4, motor: [-0.32, 0.035, 0.32] },
          { arm: [0.2, 0.01, 0.2], rotY: Math.PI / 4, motor: [0.32, 0.035, 0.32] }
        ].map((cfg, idx) => (
          <group key={idx}>
            <mesh
              position={cfg.arm as [number, number, number]}
              rotation={[0, cfg.rotY, 0]}
              castShadow
            >
              <boxGeometry args={[0.03, 0.022, 0.36]} />
              <meshStandardMaterial color="#23252c" metalness={0.5} roughness={0.35} />
            </mesh>
            <group position={cfg.motor as [number, number, number]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.038, 0.042, 0.042, 16]} />
                <meshStandardMaterial color="#18191e" metalness={0.8} roughness={0.22} />
              </mesh>
              <mesh
                ref={(el) => {
                  rotorRefs.current[idx] = el;
                }}
                position={[0, 0.03, 0]}
              >
                <boxGeometry args={[0.32, 0.008, 0.03]} />
                <meshStandardMaterial color="#f47738" metalness={0.35} roughness={0.4} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Airborne Crop GIS Scanning Cone */}
        <mesh position={[0, -0.42, 0]}>
          <coneGeometry args={[0.38, 0.72, 24, 1, true]} />
          <meshBasicMaterial
            ref={scanMatRef}
            color="#00e5ff"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};
