import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DriveControlsInput } from '../../three/IsometricRoomCanvas';
import { StudioTexturePack } from '../studioTextures';

interface RightStudioInventionsProps {
  textures: StudioTexturePack;
  activeStop: number;
  hoveredStop: number | null;
  isControllingRobot: boolean;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  keysPressed: React.MutableRefObject<Record<string, boolean>>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop: (stopIdx: number | null) => void;
  onRobotPose?: (pos: THREE.Vector3) => void;
}

export const RightStudioInventions: React.FC<RightStudioInventionsProps> = ({
  textures,
  activeStop,
  hoveredStop,
  isControllingRobot,
  driveInputRef,
  keysPressed,
  reducedMotion,
  onSelectStop,
  onHoverStop,
  onRobotPose
}) => {
  // Project 04 — CNC Mill refs
  const cncGantryRef = useRef<THREE.Group | null>(null);
  const cncSpindleRef = useRef<THREE.Group | null>(null);
  const cncDoorRef = useRef<THREE.Mesh | null>(null);

  // Project 05 — Hostel Campus Roofs ref (lifts vertically when active)
  const roofGroupRef = useRef<THREE.Group | null>(null);

  // Project 07 — CareBuddy Robot refs (shelf companion + floor route rover shuttle)
  const careBuddyRef = useRef<THREE.Group | null>(null);
  const careHeadRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Mesh | null>(null);
  const eyeLeftRef = useRef<THREE.Mesh | null>(null);
  const eyeRightRef = useRef<THREE.Mesh | null>(null);

  // Floor Companion Rover Shuttle for "Drive the robot" (Physically routed on floor, never clips shelves)
  const floorBotRef = useRef<THREE.Group | null>(null);
  const floorBotState = useRef({
    x: -0.35,
    z: 1.55,
    yaw: 0.48,
    hopY: 0,
    hopVy: 0,
    lastHop: 0
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // 1. Project 04 — CNC Mill Animation
    const cncActive = activeStop === 4 || hoveredStop === 4;
    if (cncGantryRef.current && !reducedMotion) {
      const freq = cncActive ? 2.4 : 0.7;
      const ampX = cncActive ? 0.16 : 0.05;
      const ampZ = cncActive ? 0.11 : 0.03;
      cncGantryRef.current.position.x = Math.sin(t * freq) * ampX;
      cncGantryRef.current.position.z = Math.cos(t * freq * 0.8) * ampZ;
    }
    if (cncSpindleRef.current && !reducedMotion) {
      cncSpindleRef.current.rotation.y += dt * (cncActive ? 26 : 5);
    }
    if (cncDoorRef.current) {
      const targetY = cncActive ? 0.34 : 0.44;
      cncDoorRef.current.position.y = THREE.MathUtils.lerp(cncDoorRef.current.position.y, targetY, dt * 4);
    }

    // 2. Project 05 — Hostel Campus Exploded Roof Reveal
    if (roofGroupRef.current) {
      const targetLift = activeStop === 5 ? 0.24 : hoveredStop === 5 ? 0.06 : 0;
      roofGroupRef.current.position.y = THREE.MathUtils.lerp(roofGroupRef.current.position.y, targetLift, dt * 4.5);
    }

    // 3. Project 07 — CareBuddy Robot on Shelf
    const careActive = activeStop === 7 || hoveredStop === 7;
    if (careHeadRef.current && !reducedMotion) {
      careHeadRef.current.rotation.y = careActive ? 0.15 : Math.sin(t * 0.8) * 0.2;
      careHeadRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
    }
    if (careBuddyRef.current && !reducedMotion) {
      careBuddyRef.current.position.y = 1.93 + Math.sin(t * 1.9) * 0.01;
    }
    if (rightArmRef.current) {
      const targetWave = careActive && !reducedMotion ? -2.2 + Math.sin(t * 7) * 0.35 : -0.3;
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetWave, dt * 6);
    }
    if (eyeLeftRef.current && eyeRightRef.current && !reducedMotion) {
      const blinkCycle = t % 4.2;
      const blinkY = blinkCycle > 4.02 ? 0.15 : 1.0;
      eyeLeftRef.current.scale.y = blinkY;
      eyeRightRef.current.scale.y = blinkY;
    }

    // 4. Interactive Floor Companion Robot ("Drive the robot" preserves exact physical floor boundary)
    if (floorBotRef.current) {
      const fs = floorBotState.current;
      if (isControllingRobot) {
        const k = keysPressed.current;
        const ext = driveInputRef.current;
        const forward =
          (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) + ext.forward;
        const turn =
          (k['a'] || k['arrowleft'] ? 1 : 0) - (k['d'] || k['arrowright'] ? 1 : 0) + ext.turn;
        fs.yaw += turn * dt * 2.7;
        const speed = 2.3 * forward * dt;
        fs.x = THREE.MathUtils.clamp(fs.x + Math.sin(fs.yaw) * speed, -1.0, 2.5);
        fs.z = THREE.MathUtils.clamp(fs.z + Math.cos(fs.yaw) * speed, -1.35, 2.55);

        const wantHop = k[' '] || ext.hopTrigger !== fs.lastHop;
        if (wantHop && fs.hopY <= 0.001) {
          fs.hopVy = 4.1;
          fs.lastHop = ext.hopTrigger;
        }
      } else {
        // Gentle idle micro-cruise on open studio rug when not driven
        if (!reducedMotion) {
          const tx = -0.35 + Math.sin(t * 0.35) * 0.52;
          const tz = 1.45 + Math.cos(t * 0.35) * 0.42;
          const dx = tx - fs.x;
          const dz = tz - fs.z;
          fs.x = THREE.MathUtils.lerp(fs.x, tx, dt * 1.6);
          fs.z = THREE.MathUtils.lerp(fs.z, tz, dt * 1.6);
          if (Math.hypot(dx, dz) > 0.015) {
            const desired = Math.atan2(dx, dz);
            const diff = Math.atan2(Math.sin(desired - fs.yaw), Math.cos(desired - fs.yaw));
            fs.yaw += diff * dt * 2.6;
          }
        }
      }
      if (fs.hopY > 0 || fs.hopVy > 0) {
        fs.hopY += fs.hopVy * dt;
        fs.hopVy -= 14 * dt;
        if (fs.hopY <= 0) {
          fs.hopY = 0;
          fs.hopVy = 0;
        }
      }
      floorBotRef.current.position.set(fs.x, fs.hopY, fs.z);
      floorBotRef.current.rotation.y = fs.yaw;
      onRobotPose?.(floorBotRef.current.position);
    }
  });

  return (
    <group name="RightStudioInventions">
      {/* === PROJECT 04: SMART PREDICTIVE MAINTENANCE AI — INDUSTRIAL ENCLOSED CNC MILL === */}
      <group
        position={[1.9, 0.885, -2.42]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(4);
        }}
        onPointerOver={() => onHoverStop(4)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Heavy Machined Base Housing + CNC Mill Front Plaque */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.06, 0.16, 0.84]} />
          <meshStandardMaterial color="#1d1e24" metalness={0.62} roughness={0.34} />
        </mesh>
        {/* E-Stop Button + Status LEDs on Front Fascia */}
        <mesh position={[-0.36, 0.1, 0.425]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 14]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[-0.27, 0.1, 0.425]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.5} />
        </mesh>

        {/* Aluminum Frame Enclosure Pillars & Top Header */}
        {[
          [-0.48, 0.48, 0.38],
          [0.48, 0.48, 0.38],
          [-0.48, 0.48, -0.38],
          [0.48, 0.48, -0.38]
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]} castShadow>
            <boxGeometry args={[0.06, 0.66, 0.06]} />
            <meshStandardMaterial color="#a6acb8" metalness={0.82} roughness={0.26} />
          </mesh>
        ))}
        <mesh position={[0, 0.82, 0]} castShadow>
          <boxGeometry args={[1.04, 0.06, 0.82]} />
          <meshStandardMaterial color="#8f96a3" metalness={0.78} roughness={0.28} />
        </mesh>

        {/* Translucent Protective Glass Enclosure Walls + Sliding Front Shield */}
        <mesh ref={cncDoorRef} position={[0, 0.44, 0.385]}>
          <boxGeometry args={[0.88, 0.56, 0.016]} />
          <meshPhysicalMaterial color="#dff0ff" transparent opacity={0.24} roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[-0.485, 0.46, 0]}>
          <boxGeometry args={[0.015, 0.58, 0.7]} />
          <meshPhysicalMaterial color="#dff0ff" transparent opacity={0.2} roughness={0.08} />
        </mesh>

        {/* Machined Aluminum Bed & Moving Spindle Gantry */}
        <mesh position={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.58, 0.04, 0.48]} />
          <meshStandardMaterial color="#707784" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.135, 0.045, 22]} />
          <meshStandardMaterial color="#c49052" metalness={0.78} roughness={0.22} />
        </mesh>
        <group ref={cncGantryRef} position={[0, 0.46, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.76, 0.065, 0.1]} />
            <meshStandardMaterial color="#2a2d36" metalness={0.65} />
          </mesh>
          <group ref={cncSpindleRef} position={[0, -0.02, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.055, 0.055, 0.2, 18]} />
              <meshStandardMaterial color="#f47738" metalness={0.72} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.14, 0]}>
              <coneGeometry args={[0.018, 0.09, 12]} />
              <meshStandardMaterial color="#e8eef5" metalness={0.95} roughness={0.14} />
            </mesh>
          </group>
        </group>

        {/* Control Telemetry Monitor Mounted on Left Side */}
        <group position={[-0.64, 0.34, 0.12]} rotation={[0, 0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.22, 0.03]} />
            <meshStandardMaterial color="#1f2026" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.26, 0.17]} />
            <meshStandardMaterial
              map={textures.cncPanel}
              emissive="#ffffff"
              emissiveMap={textures.cncPanel}
              emissiveIntensity={activeStop === 4 || hoveredStop === 4 ? 1.35 : 0.8}
            />
          </mesh>
        </group>
      </group>

      {/* === PROJECT 07: CAREBRIDGE AI — CAREBUDDY CERAMIC COMPANION ROBOT ON LOWER RIGHT SHELF === */}
      <group
        ref={careBuddyRef}
        position={[1.62, 1.93, -2.72]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(7);
        }}
        onPointerOver={() => onHoverStop(7)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Slim Circular Wireless Charging Dock */}
        <mesh position={[0, 0.012, 0]}>
          <cylinderGeometry args={[0.14, 0.155, 0.024, 22]} />
          <meshStandardMaterial color="#252730" metalness={0.55} roughness={0.32} />
        </mesh>
        {/* Rounded White Ceramic Body */}
        <mesh position={[0, 0.13, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.125, 0.2, 22]} />
          <meshStandardMaterial color="#f6f2eb" roughness={0.22} metalness={0.08} />
        </mesh>
        {/* Chest CareBuddy Emerald Accent Pill */}
        <mesh position={[0, 0.13, 0.116]}>
          <boxGeometry args={[0.075, 0.028, 0.01]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.1} />
        </mesh>
        {/* Articulated Left & Waving Right Ceramic Arms */}
        <mesh position={[-0.135, 0.14, 0.01]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.024, 0.022, 0.13, 12]} />
          <meshStandardMaterial color="#efe9dd" roughness={0.25} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.135, 0.14, 0.01]} rotation={[0, 0, -0.3]}>
          <cylinderGeometry args={[0.024, 0.022, 0.13, 12]} />
          <meshStandardMaterial color="#efe9dd" roughness={0.25} />
        </mesh>
        {/* Rounded Expressive Visor Head */}
        <group ref={careHeadRef} position={[0, 0.31, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.25, 0.18, 0.19]} />
            <meshStandardMaterial color="#f6f2eb" roughness={0.2} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0, 0.095]}>
            <planeGeometry args={[0.21, 0.13]} />
            <meshPhysicalMaterial color="#090c12" roughness={0.08} metalness={0.35} clearcoat={1} />
          </mesh>
          {/* Glowing Blinking Cyan Eyes */}
          <mesh ref={eyeLeftRef} position={[-0.048, 0.012, 0.098]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          <mesh ref={eyeRightRef} position={[0.048, 0.012, 0.098]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          {/* Friendly Subtle Smile Arc */}
          <mesh position={[0, -0.026, 0.098]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.026, 0.005, 8, 16, Math.PI]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
        </group>
      </group>

      {/* === FLOOR COMPANION ROBOT FOR "DRIVE THE ROBOT" (CareBuddy Floor Shuttle) === */}
      <group
        ref={floorBotRef}
        position={[-0.35, 0, 1.55]}
        rotation={[0, 0.48, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(7);
        }}
        onPointerOver={() => onHoverStop(7)}
        onPointerOut={() => onHoverStop(null)}
      >
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[0.38, 0.09, 0.46]} />
          <meshStandardMaterial color="#f5f1e9" roughness={0.28} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.16, 0.06]} castShadow>
          <cylinderGeometry args={[0.08, 0.095, 0.08, 18]} />
          <meshStandardMaterial color="#1f222a" metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.11, 0.235]}>
          <boxGeometry args={[0.24, 0.035, 0.015]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        {[
          [-0.2, 0.065, 0.15],
          [0.2, 0.065, 0.15],
          [-0.2, 0.065, -0.15],
          [0.2, 0.065, -0.15]
        ].map((wp, wi) => (
          <mesh key={wi} position={wp as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.065, 0.065, 0.045, 16]} />
            <meshStandardMaterial color="#1c1d24" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* === PROJECT 05: HOSTEL MANAGEMENT SYSTEM — FRONT-RIGHT CAMPUS DISPLAY TABLE === */}
      <group
        position={[1.52, 0, 1.48]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(5);
        }}
        onPointerOver={() => onHoverStop(5)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Walnut Display Tabletop + Slim Steel Legs + Front Brass Plaque */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.065, 1.48]} />
          <meshStandardMaterial map={textures.walnutWood} roughness={0.4} />
        </mesh>
        {[
          [-0.82, 0.35, 0.64],
          [0.82, 0.35, 0.64],
          [-0.82, 0.35, -0.64],
          [0.82, 0.35, -0.64]
        ].map((lp, i) => (
          <mesh key={i} position={lp as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.028, 0.026, 0.7, 12]} />
            <meshStandardMaterial color="#1c1d22" metalness={0.7} />
          </mesh>
        ))}
        {/* Hostel Campus Brass Plaque */}
        <mesh position={[0, 0.72, 0.745]}>
          <planeGeometry args={[0.52, 0.12]} />
          <meshStandardMaterial map={textures.hostelPlaque} roughness={0.3} />
        </mesh>

        {/* Campus Courtyard Lawn Base + Walkways */}
        <mesh position={[0, 0.768, 0]} receiveShadow>
          <boxGeometry args={[1.64, 0.032, 1.3]} />
          <meshStandardMaterial color="#3c5938" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.786, 0.04]}>
          <boxGeometry args={[1.48, 0.008, 0.16]} />
          <meshStandardMaterial color="#cfc8bc" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.786, 0]}>
          <boxGeometry args={[0.16, 0.008, 1.18]} />
          <meshStandardMaterial color="#cfc8bc" roughness={0.8} />
        </mesh>

        {/* Four Miniature Multi-Story Hostel Blocks with Glowing Dorm Windows */}
        {[
          { x: -0.46, z: -0.32, w: 0.48, h: 0.34, d: 0.36 },
          { x: 0.46, z: -0.32, w: 0.48, h: 0.34, d: 0.36 },
          { x: -0.46, z: 0.34, w: 0.48, h: 0.28, d: 0.34 },
          { x: 0.46, z: 0.34, w: 0.48, h: 0.28, d: 0.34 }
        ].map((b, bi) => (
          <group key={bi} position={[b.x, 0.785, b.z]}>
            <mesh position={[0, b.h / 2, 0]} castShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial color="#ece5d8" roughness={0.55} />
            </mesh>
            {/* Glowing Interior Floor Slabs Revealed when Roof Lifts */}
            <mesh position={[0, b.h * 0.48, 0]}>
              <boxGeometry args={[b.w - 0.06, 0.04, b.d - 0.06]} />
              <meshStandardMaterial color="#ffb566" emissive="#f47738" emissiveIntensity={0.65} />
            </mesh>
            {/* Exterior Illuminated Dorm Windows */}
            {[-0.14, 0, 0.14].map((wx, wi) => (
              <React.Fragment key={wi}>
                <mesh position={[wx, b.h * 0.36, b.d / 2 + 0.002]}>
                  <planeGeometry args={[0.075, 0.052]} />
                  <meshStandardMaterial color="#ffd488" emissive="#ffb566" emissiveIntensity={1.15} />
                </mesh>
                <mesh position={[wx, b.h * 0.7, b.d / 2 + 0.002]}>
                  <planeGeometry args={[0.075, 0.052]} />
                  <meshStandardMaterial color="#ffd488" emissive="#ffb566" emissiveIntensity={1.15} />
                </mesh>
              </React.Fragment>
            ))}
          </group>
        ))}

        {/* Vertically Separating Building Roofs + Streetlights on Click */}
        <group ref={roofGroupRef}>
          {[
            { x: -0.46, z: -0.32, y: 1.135, w: 0.52, d: 0.4 },
            { x: 0.46, z: -0.32, y: 1.135, w: 0.52, d: 0.4 },
            { x: -0.46, z: 0.34, y: 1.075, w: 0.52, d: 0.38 },
            { x: 0.46, z: 0.34, y: 1.075, w: 0.52, d: 0.38 }
          ].map((rf, ri) => (
            <mesh key={ri} position={[rf.x, rf.y, rf.z]} castShadow>
              <boxGeometry args={[rf.w, 0.03, rf.d]} />
              <meshStandardMaterial color="#8f5436" roughness={0.48} />
            </mesh>
          ))}
        </group>

        {/* Miniature Courtyard Trees & Warm Streetlights */}
        {[
          [-0.74, 0.84, 0],
          [0.74, 0.84, 0],
          [0, 0.84, -0.56],
          [0, 0.84, 0.56]
        ].map(([tx, ty, tz], ti) => (
          <group key={ti} position={[tx, ty, tz]}>
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry args={[0.01, 0.012, 0.05, 6]} />
              <meshStandardMaterial color="#4e321d" />
            </mesh>
            <mesh position={[0, 0.03, 0]} castShadow>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#4a823f" roughness={0.65} />
            </mesh>
          </group>
        ))}
        {[
          [-0.14, 0.88, 0.16],
          [0.14, 0.88, -0.16]
        ].map(([lx, ly, lz], li) => (
          <group key={li} position={[lx, ly, lz]}>
            <mesh position={[0, -0.045, 0]}>
              <cylinderGeometry args={[0.005, 0.006, 0.1, 6]} />
              <meshStandardMaterial color="#252730" />
            </mesh>
            <mesh position={[0, 0.01, 0]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#fff3dc" emissive="#ffb566" emissiveIntensity={1.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
