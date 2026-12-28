import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type RoomControlMode = 'none' | 'rover' | 'drone';

export interface DriveControlsInput {
  forward: number;
  turn: number;
  ascend: number;
  hopTrigger: number;
  scanTrigger: number;
}

interface IsometricRoomCanvasProps {
  activeStop: number; // 0 = Hero, 1..8 = Projects, 9 = Drawers, 10 = Milestones, 11 = Outro
  openDrawerIdx: number | null; // 0, 1, 2
  theme: 'dark' | 'light';
  driveMode: boolean;
  controlMode?: RoomControlMode;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop?: (stopIdx: number | null) => void;
}

const STOP_FRAMING_DESKTOP: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [9.5, 6.65, 9.5], target: [-1.72, 1.32, 0.2] }, // 0 Hero: crisp full isometric room on right
  { pos: [3.1, 2.75, 4.9], target: [-0.45, 0.62, 1.4] },  // 1 AgriShield Drone
  { pos: [4.8, 2.9, 2.4], target: [1.85, 1.65, -0.5] },   // 2 NeuroML Gimbal Atom
  { pos: [4.5, 2.75, 5.1], target: [1.05, 0.68, 1.65] },  // 3 Fall Detection Radar Rig
  { pos: [3.2, 2.8, 1.4], target: [0.45, 1.48, -1.75] },  // 4 Predictive Maint CNC
  { pos: [1.4, 2.9, 1.7], target: [-2.15, 1.68, -1.4] },  // 5 Hostel Maquette & Pinboard
  { pos: [3.6, 2.7, 1.6], target: [1.28, 1.48, -1.25] },  // 6 AI Answer Auditor Laptop
  { pos: [2.4, 2.9, 1.2], target: [-0.05, 1.75, -2.55] }, // 7 CareBridge Doorway Display
  { pos: [1.5, 2.7, 1.1], target: [-1.55, 1.42, -2.25] }, // 8 MediConnect QR Parcels
  { pos: [2.1, 2.1, 2.1], target: [1.1, 0.96, -1.05] },   // 9 The Drawers
  { pos: [1.9, 2.8, 1.8], target: [-1.75, 1.55, -2.15] }, // 10 Studio Milestones / Trophy
  { pos: [10.0, 7.3, 10.0], target: [0.0, 1.35, 0.0] }    // 11 Outro Pullback
];

const STOP_FRAMING_MOBILE: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [10.8, 8.3, 10.8], target: [0.05, 0.15, 0.05] },
  { pos: [3.6, 3.3, 5.8], target: [-0.45, 0.25, 1.4] },
  { pos: [5.4, 3.5, 3.1], target: [1.85, 1.15, -0.5] },
  { pos: [5.1, 3.3, 5.8], target: [1.05, 0.3, 1.65] },
  { pos: [3.8, 3.4, 2.2], target: [0.45, 1.0, -1.75] },
  { pos: [2.1, 3.4, 2.4], target: [-2.15, 1.2, -1.4] },
  { pos: [4.2, 3.3, 2.4], target: [1.28, 1.0, -1.25] },
  { pos: [3.1, 3.4, 2.0], target: [-0.05, 1.25, -2.55] },
  { pos: [2.3, 3.2, 1.9], target: [-1.55, 0.95, -2.25] },
  { pos: [2.8, 2.7, 2.9], target: [1.1, 0.65, -1.05] },
  { pos: [2.6, 3.3, 2.6], target: [-1.75, 1.1, -2.15] },
  { pos: [10.8, 8.2, 10.8], target: [0.0, 0.4, 0.0] }
];

const WINDOW_STARS: Array<[number, number]> = [
  [-0.36, 0.42],
  [0.12, 0.48],
  [0.42, 0.26],
  [-0.44, -0.14],
  [-0.08, -0.32],
  [0.34, -0.28],
  [0.18, 0.04],
  [-0.22, 0.14]
];

const PINBOARD_NODES: Array<[number, number]> = [
  [-0.44, 0.18],
  [-0.14, -0.12],
  [0.18, 0.16],
  [0.44, -0.14]
];

// 3D BCC Crystal Lattice nodes for NeuroML Studio on right desk corner
const CRYSTAL_NODES: Array<[number, number, number, boolean]> = [
  [-0.18, -0.18, -0.18, false], [0.18, -0.18, -0.18, false],
  [-0.18, 0.18, -0.18, false], [0.18, 0.18, -0.18, false],
  [-0.18, -0.18, 0.18, false], [0.18, -0.18, 0.18, false],
  [-0.18, 0.18, 0.18, false], [0.18, 0.18, 0.18, false],
  [0, 0, 0, true],
  [0, -0.18, 0, false], [0, 0.18, 0, false],
  [-0.18, 0, 0, false], [0.18, 0, 0, false],
  [0, 0, -0.18, false], [0, 0, 0.18, false]
];

const RoomInterior: React.FC<{
  activeStop: number;
  openDrawerIdx: number | null;
  theme: 'dark' | 'light';
  driveMode: boolean;
  controlMode?: RoomControlMode;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop?: (stopIdx: number | null) => void;
}> = ({
  activeStop,
  openDrawerIdx,
  theme,
  driveMode,
  controlMode,
  driveInputRef,
  reducedMotion,
  onSelectStop,
  onHoverStop
}) => {
  const { camera, size, gl } = useThree();
  const isDark = theme === 'dark';
  const activeControl: RoomControlMode = controlMode ?? (driveMode ? 'rover' : 'none');

  const lookAtVec = useRef(new THREE.Vector3(-1.72, 1.32, 0.2));
  const targetPos = useRef(new THREE.Vector3(9.5, 6.65, 9.5));
  const targetLook = useRef(new THREE.Vector3(-1.72, 1.32, 0.2));

  // Interactive prop refs
  const droneRef = useRef<THREE.Group | null>(null);
  const droneGroundRef = useRef<THREE.Group | null>(null);
  const droneBeamMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const rotorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const droneState = useRef({
    x: -0.38,
    y: 1.28,
    z: 1.3,
    yaw: 0.45,
    pitch: 0,
    roll: 0,
    scanPulse: 0,
    lastScanTrigger: 0
  });
  const neuralRef = useRef<THREE.Group | null>(null);
  const ringARef = useRef<THREE.Mesh | null>(null);
  const ringBRef = useRef<THREE.Mesh | null>(null);
  const ringCRef = useRef<THREE.Mesh | null>(null);
  const sensorRef = useRef<THREE.Group | null>(null);
  const sweepRef = useRef<THREE.Mesh | null>(null);
  const spindleRef = useRef<THREE.Mesh | null>(null);
  const secondHandRef = useRef<THREE.Mesh | null>(null);
  const sphereShelfRef = useRef<THREE.Mesh | null>(null);
  const drawer0Ref = useRef<THREE.Group | null>(null);
  const drawer1Ref = useRef<THREE.Group | null>(null);
  const drawer2Ref = useRef<THREE.Group | null>(null);
  const hologramRef = useRef<THREE.Group | null>(null);

  // Rover interactive state (separated cleanly near front-left plant)
  const roverGroupRef = useRef<THREE.Group | null>(null);
  const roverState = useRef({
    x: -1.95,
    z: 1.95,
    yaw: 0.72,
    hopVy: 0,
    hopY: 0,
    lastHopTrigger: 0
  });
  const keysPressed = useRef<Record<string, boolean>>({});
  const [hoveredObj, setHoveredObj] = useState<number | null>(null);

  useEffect(() => {
    gl.domElement.style.cursor = hoveredObj !== null ? 'pointer' : 'auto';
    onHoverStop?.(hoveredObj);
    return () => {
      gl.domElement.style.cursor = 'auto';
    };
  }, [hoveredObj, gl, onHoverStop]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const qrData = useMemo(
    () => [
      1, 1, 1, 0, 1,
      1, 0, 1, 1, 0,
      1, 1, 1, 0, 1,
      0, 1, 0, 1, 1,
      1, 0, 1, 1, 1
    ],
    []
  );

  const hologramDots = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < 16; i++) {
      const ratio = i / 15;
      const y = (ratio - 0.5) * 1.45;
      const w = Math.sin(ratio * Math.PI * 2) * 0.2;
      pts.push([w, y, 0.06], [-w, y, 0.06]);
    }
    return pts;
  }, []);

  const shelfSegments = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => {
      const u = (i - 4) / 4; // -1..1
      const x = u * 0.78;
      const y = 2.4 - (1 - u * u) * 0.1;
      const rotZ = Math.atan(0.2 * u);
      return { x, y, rotZ };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const isMobile = size.width < 768;

    // 1. Update Rover Driving Physics
    if (roverGroupRef.current) {
      if (activeControl === 'rover') {
        const k = keysPressed.current;
        const ext = driveInputRef.current;
        const forward =
          (k['w'] || k['arrowup'] ? 1 : 0) -
          (k['s'] || k['arrowdown'] ? 1 : 0) +
          ext.forward;
        const turn =
          (k['a'] || k['arrowleft'] ? 1 : 0) -
          (k['d'] || k['arrowright'] ? 1 : 0) +
          ext.turn;

        roverState.current.yaw += turn * dt * 2.7;
        const speed = 2.4 * forward * dt;
        roverState.current.x = THREE.MathUtils.clamp(
          roverState.current.x + Math.sin(roverState.current.yaw) * speed,
          -2.4,
          1.95
        );
        roverState.current.z = THREE.MathUtils.clamp(
          roverState.current.z + Math.cos(roverState.current.yaw) * speed,
          -1.45,
          2.65
        );

        const wantHop = k[' '] || ext.hopTrigger !== roverState.current.lastHopTrigger;
        if (wantHop && roverState.current.hopY <= 0.001) {
          roverState.current.hopVy = 4.2;
          roverState.current.lastHopTrigger = ext.hopTrigger;
        }
      }

      if (roverState.current.hopY > 0 || roverState.current.hopVy > 0) {
        roverState.current.hopY += roverState.current.hopVy * dt;
        roverState.current.hopVy -= 14 * dt;
        if (roverState.current.hopY <= 0) {
          roverState.current.hopY = 0;
          roverState.current.hopVy = 0;
        }
      }

      roverGroupRef.current.position.set(
        roverState.current.x,
        roverState.current.hopY,
        roverState.current.z
      );
      roverGroupRef.current.rotation.y = roverState.current.yaw;
    }

    // 1b. Update Flying Drone Physics (Controllable OR Autonomous Studio Patrol)
    if (droneRef.current) {
      if (activeControl === 'drone') {
        const k = keysPressed.current;
        const ext = driveInputRef.current;
        const forward =
          (k['w'] || k['arrowup'] ? 1 : 0) -
          (k['s'] || k['arrowdown'] ? 1 : 0) +
          ext.forward;
        const turn =
          (k['a'] || k['arrowleft'] ? 1 : 0) -
          (k['d'] || k['arrowright'] ? 1 : 0) +
          ext.turn;
        const ascend =
          (k['e'] || k[' '] ? 1 : 0) -
          (k['q'] || k['shift'] ? 1 : 0) +
          ext.ascend;

        droneState.current.yaw += turn * dt * 2.5;
        const flySpeed = 2.65 * forward * dt;
        droneState.current.x = THREE.MathUtils.clamp(
          droneState.current.x + Math.sin(droneState.current.yaw) * flySpeed,
          -2.45,
          2.45
        );
        droneState.current.z = THREE.MathUtils.clamp(
          droneState.current.z + Math.cos(droneState.current.yaw) * flySpeed,
          -2.45,
          2.45
        );
        droneState.current.y = THREE.MathUtils.clamp(
          droneState.current.y + ascend * dt * 1.9,
          0.46,
          3.05
        );

        droneState.current.pitch = THREE.MathUtils.lerp(
          droneState.current.pitch,
          forward * 0.22,
          dt * 8
        );
        droneState.current.roll = THREE.MathUtils.lerp(
          droneState.current.roll,
          -turn * 0.26,
          dt * 8
        );

        if (k['f'] || ext.scanTrigger !== droneState.current.lastScanTrigger) {
          droneState.current.scanPulse = 1.0;
          droneState.current.lastScanTrigger = ext.scanTrigger;
        }
      } else if (!reducedMotion) {
        // Gentle autonomous patrol flight inside room; settles over crop pad when Stop 01 is focused
        const tx = activeStop === 1 ? -0.38 : -0.25 + Math.sin(t * 0.52) * 1.18;
        const tz = activeStop === 1 ? 1.3 : 1.02 + Math.sin(t * 1.04) * 0.56;
        const ty = activeStop === 1 ? 0.72 + Math.sin(t * 2.2) * 0.05 : 1.38 + Math.sin(t * 1.65) * 0.14;

        const dx = tx - droneState.current.x;
        const dz = tz - droneState.current.z;
        droneState.current.x = THREE.MathUtils.lerp(droneState.current.x, tx, dt * 2.4);
        droneState.current.z = THREE.MathUtils.lerp(droneState.current.z, tz, dt * 2.4);
        droneState.current.y = THREE.MathUtils.lerp(droneState.current.y, ty, dt * 2.4);

        if (Math.hypot(dx, dz) > 0.02 && activeStop !== 1) {
          const desiredYaw = Math.atan2(dx, dz);
          const diff = Math.atan2(
            Math.sin(desiredYaw - droneState.current.yaw),
            Math.cos(desiredYaw - droneState.current.yaw)
          );
          droneState.current.yaw += diff * dt * 3.0;
        }
        droneState.current.pitch = THREE.MathUtils.lerp(
          droneState.current.pitch,
          activeStop === 1 ? 0 : 0.08,
          dt * 4
        );
        droneState.current.roll = THREE.MathUtils.lerp(
          droneState.current.roll,
          activeStop === 1 ? 0 : Math.sin(t * 0.52) * 0.09,
          dt * 4
        );
      }

      if (droneState.current.scanPulse > 0) {
        droneState.current.scanPulse = Math.max(0, droneState.current.scanPulse - dt * 0.85);
      }

      droneRef.current.position.set(
        droneState.current.x,
        droneState.current.y,
        droneState.current.z
      );
      droneRef.current.rotation.set(
        droneState.current.pitch,
        droneState.current.yaw,
        droneState.current.roll
      );

      if (droneGroundRef.current) {
        droneGroundRef.current.position.set(droneState.current.x, 0.025, droneState.current.z);
        const pulseScale = 1 + droneState.current.scanPulse * 0.45;
        droneGroundRef.current.scale.set(pulseScale, 1, pulseScale);
      }
      if (droneBeamMatRef.current) {
        droneBeamMatRef.current.opacity = 0.14 + droneState.current.scanPulse * 0.34;
      }
    }

    // 2. Camera Choreography
    if (activeControl === 'rover') {
      targetPos.current.set(
        roverState.current.x + 5.2,
        4.6,
        roverState.current.z + 5.2
      );
      targetLook.current.set(roverState.current.x, 0.5, roverState.current.z);
    } else if (activeControl === 'drone') {
      targetPos.current.set(
        droneState.current.x + 4.4,
        Math.max(2.7, droneState.current.y + 2.35),
        droneState.current.z + 4.4
      );
      targetLook.current.set(
        droneState.current.x,
        droneState.current.y,
        droneState.current.z
      );
    } else {
      const bank = isMobile ? STOP_FRAMING_MOBILE : STOP_FRAMING_DESKTOP;
      const frame = bank[Math.min(activeStop, bank.length - 1)] ?? bank[0];
      targetPos.current.set(frame.pos[0], frame.pos[1], frame.pos[2]);
      targetLook.current.set(frame.target[0], frame.target[1], frame.target[2]);
    }

    const lerpSpeed = reducedMotion ? 1 : 4.2 * dt;
    camera.position.lerp(targetPos.current, lerpSpeed);
    lookAtVec.current.lerp(targetLook.current, lerpSpeed);
    camera.lookAt(lookAtVec.current);

    // 3. Ambient Motion
    if (!reducedMotion) {
      const rotorSpeed = activeControl === 'drone' ? 28 : 20;
      rotorRefs.current.forEach((r) => {
        if (r) r.rotation.y += dt * rotorSpeed;
      });
      if (neuralRef.current) {
        neuralRef.current.rotation.y = t * 0.42;
      }
      if (ringARef.current) {
        ringARef.current.rotation.z = t * 0.65;
        ringARef.current.rotation.x = Math.sin(t * 0.4) * 0.35 + 0.6;
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.y = -t * 0.55;
        ringBRef.current.rotation.z = -0.7;
      }
      if (ringCRef.current) {
        ringCRef.current.rotation.x = t * 0.48;
      }
      if (sensorRef.current) {
        sensorRef.current.rotation.y = -t * 0.72;
      }
      if (sweepRef.current) {
        sweepRef.current.rotation.z = t * 0.72;
      }
      if (spindleRef.current) {
        spindleRef.current.position.y = 0.28 + Math.sin(t * 3.1) * 0.03;
        spindleRef.current.rotation.y += dt * 8;
      }
      if (secondHandRef.current) {
        secondHandRef.current.rotation.z = -t * 0.55;
      }
      if (sphereShelfRef.current) {
        const u = Math.sin(t * 0.55) * 0.72;
        sphereShelfRef.current.position.set(u * 0.68, 2.41 - (1 - u * u) * 0.09 + 0.12, 0);
      }
      if (hologramRef.current) {
        hologramRef.current.rotation.y = Math.sin(t * 0.8) * 0.22;
      }
    }

    const d0Target = openDrawerIdx === 0 ? 0.26 : 0;
    const d1Target = openDrawerIdx === 1 ? 0.26 : 0;
    const d2Target = openDrawerIdx === 2 ? 0.26 : 0;
    if (drawer0Ref.current) {
      drawer0Ref.current.position.z = THREE.MathUtils.lerp(drawer0Ref.current.position.z, d0Target, dt * 8);
    }
    if (drawer1Ref.current) {
      drawer1Ref.current.position.z = THREE.MathUtils.lerp(drawer1Ref.current.position.z, d1Target, dt * 8);
    }
    if (drawer2Ref.current) {
      drawer2Ref.current.position.z = THREE.MathUtils.lerp(drawer2Ref.current.position.z, d2Target, dt * 8);
    }
  });

  const floorColor = isDark ? '#4a3322' : '#dfbe95';
  const wallColor = isDark ? '#211819' : '#e8decb';
  const wallBackColor = isDark ? '#291e1f' : '#efe7d7';
  const woodColor = isDark ? '#9a6539' : '#d29e68';
  const accentColor = isDark ? '#e08e5c' : '#9a4c24';

  return (
    <group>
      {/* Atmospheric Lighting Matching Hardhik's Warm Desk Lamp & Cool Moonlight Contrast */}
      <ambientLight intensity={isDark ? 0.36 : 1.05} color={isDark ? '#ffe4cc' : '#fff9f0'} />
      <hemisphereLight
        args={[isDark ? '#ffd4af' : '#ffffff', isDark ? '#121012' : '#cbbca6', isDark ? 0.48 : 0.85]}
      />
      <directionalLight
        position={[6.5, 9.5, 5.5]}
        intensity={isDark ? 0.95 : 1.55}
        color={isDark ? '#ffd1a8' : '#fff8ed'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      />
      {/* Warm Focused Desk Lamp Pool + Soft Floor Bounce */}
      <pointLight
        position={[2.15, 1.92, -1.9]}
        intensity={isDark ? 6.8 : 2.0}
        distance={8.2}
        decay={1.65}
        color="#ffac6b"
      />
      <pointLight
        position={[0.4, 2.2, 1.2]}
        intensity={isDark ? 1.6 : 0.8}
        distance={7.0}
        decay={1.8}
        color={isDark ? '#ffbe88' : '#fff6e8'}
      />
      {/* Subtle Cool Window Moonlight */}
      <pointLight
        position={[-2.2, 2.2, 0.45]}
        intensity={isDark ? 1.15 : 1.6}
        distance={5.5}
        color={isDark ? '#7098df' : '#ffe3b3'}
      />

      {/* === ROOM SHELL === */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.12, 6.4]} />
        <meshStandardMaterial color={floorColor} roughness={0.62} metalness={0.08} />
      </mesh>
      {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((x) => (
        <mesh key={x} position={[x, 0.002, 0]} receiveShadow>
          <boxGeometry args={[0.024, 0.004, 6.38]} />
          <meshStandardMaterial color={isDark ? '#2c1e14' : '#c7a47b'} roughness={0.9} />
        </mesh>
      ))}

      {/* Back Wall (-Z) & Left Wall (-X) */}
      <mesh position={[0, 1.95, -3.12]} receiveShadow>
        <boxGeometry args={[6.4, 4.02, 0.16]} />
        <meshStandardMaterial color={wallBackColor} roughness={0.88} />
      </mesh>
      <mesh position={[-3.12, 1.95, 0]} receiveShadow>
        <boxGeometry args={[0.16, 4.02, 6.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Baseboards */}
      <mesh position={[0, 0.12, -3.02]}>
        <boxGeometry args={[6.25, 0.24, 0.04]} />
        <meshStandardMaterial color={isDark ? '#8c837a' : '#f7f1e6'} roughness={0.7} />
      </mesh>
      <mesh position={[-3.02, 0.12, 0]}>
        <boxGeometry args={[0.04, 0.24, 6.25]} />
        <meshStandardMaterial color={isDark ? '#8c837a' : '#f7f1e6'} roughness={0.7} />
      </mesh>

      {/* === WINDOW WITH MOON / TWINKLING STARS ON LEFT WALL === */}
      <group position={[-3.02, 2.05, 0.4]}>
        <mesh>
          <boxGeometry args={[0.08, 1.5, 1.5]} />
          <meshStandardMaterial color={isDark ? '#c9c1b6' : '#f7f0e4'} roughness={0.5} />
        </mesh>
        <mesh position={[0.03, 0, 0]}>
          <boxGeometry args={[0.04, 1.34, 1.34]} />
          <meshStandardMaterial
            color={isDark ? '#0d1a36' : '#f8e6cb'}
            emissive={isDark ? '#0a1630' : '#ffcf8f'}
            emissiveIntensity={isDark ? 0.72 : 0.4}
          />
        </mesh>
        {/* Cross Mullions */}
        <mesh position={[0.055, 0, 0]}>
          <boxGeometry args={[0.03, 1.36, 0.05]} />
          <meshStandardMaterial color={isDark ? '#d8d0c6' : '#ffffff'} />
        </mesh>
        <mesh position={[0.055, 0, 0]}>
          <boxGeometry args={[0.03, 0.05, 1.36]} />
          <meshStandardMaterial color={isDark ? '#d8d0c6' : '#ffffff'} />
        </mesh>
        {/* Crisp Moon / Sun */}
        <mesh position={[0.052, 0.24, -0.24]}>
          <sphereGeometry args={[0.14, 18, 18]} />
          <meshStandardMaterial
            color={isDark ? '#fff5dc' : '#ffae63'}
            emissive={isDark ? '#ffeec2' : '#ff9944'}
            emissiveIntensity={1.25}
          />
        </mesh>
        {/* Night Window Stars */}
        {isDark &&
          WINDOW_STARS.map(([sz, sy], idx) => (
            <mesh key={idx} position={[0.052, sy, sz]}>
              <sphereGeometry args={[0.015, 8, 8]} />
              <meshBasicMaterial color="#efe9dd" />
            </mesh>
          ))}
        {/* Windowsill */}
        <mesh position={[0.12, -0.78, 0]}>
          <boxGeometry args={[0.24, 0.06, 1.64]} />
          <meshStandardMaterial color={isDark ? '#d5ccc0' : '#f5eee2'} roughness={0.55} />
        </mesh>
      </group>

      {/* === LUSH POTTED STUDIO PLANT IN FRONT-LEFT CORNER === */}
      <group position={[-2.62, 0, 1.05]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.16, 0.4, 18]} />
          <meshStandardMaterial color="#b35c33" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 16]} />
          <meshStandardMaterial color="#362418" />
        </mesh>
        {[
          { p: [0, 0.65, 0], r: [0.1, 0, 0.1] },
          { p: [-0.14, 0.58, 0.12], r: [0.35, 0.6, -0.35] },
          { p: [0.15, 0.62, -0.1], r: [-0.3, -0.4, 0.38] },
          { p: [0.12, 0.52, 0.16], r: [0.45, -0.8, 0.3] },
          { p: [-0.16, 0.54, -0.12], r: [-0.4, 0.9, -0.3] },
          { p: [0.02, 0.78, -0.05], r: [-0.15, 0.3, 0.12] }
        ].map((leaf, i) => (
          <mesh
            key={i}
            position={leaf.p as [number, number, number]}
            rotation={leaf.r as [number, number, number]}
            castShadow
          >
            <boxGeometry args={[0.16, 0.42, 0.02]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#407539' : '#538a46'} roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* === LEFT CREDENZA CABINET + SPECTRUM DISPLAY + TROPHY + QR PARCELS === */}
      <group position={[-1.78, 0, -2.1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 0.78, 0.62]} />
          <meshStandardMaterial color={woodColor} roughness={0.52} />
        </mesh>
        {/* 3 Door Seams & Thin Brass Pulls */}
        {[-0.33, 0.33].map((sx) => (
          <mesh key={sx} position={[sx, 0.46, 0.312]}>
            <boxGeometry args={[0.015, 0.7, 0.01]} />
            <meshStandardMaterial color="#3d2817" />
          </mesh>
        ))}
        {[-0.65, 0, 0.65].map((px) => (
          <mesh key={px} position={[px, 0.52, 0.32]}>
            <boxGeometry args={[0.02, 0.16, 0.02]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
        {[
          [-0.86, 0.06, 0.24],
          [0.86, 0.06, 0.24],
          [-0.86, 0.06, -0.24],
          [0.86, 0.06, -0.24]
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.03, 0.02, 0.14, 10]} />
            <meshStandardMaterial color={woodColor} />
          </mesh>
        ))}

        {/* === STOP 10: CHALICE GOLDEN TROPHY === */}
        <group
          position={[0.16, 0.85, 0.02]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(10);
          }}
          onPointerOver={() => setHoveredObj(10)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.18, 0.08, 0.18]} />
            <meshStandardMaterial color="#3a281d" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.03, 0.06, 0.14, 14]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.13, 0.06, 0.2, 18]} />
            <meshStandardMaterial color="#e6bf4d" metalness={0.9} roughness={0.16} />
          </mesh>
        </group>

        {/* === STOP 08: DOUBLE MEDICONNECT QR HEALTH PASSPORT PARCELS === */}
        <group
          position={[0.62, 0.85, -0.02]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(8);
          }}
          onPointerOver={() => setHoveredObj(8)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Large Box */}
          <mesh position={[0.08, 0.24, 0]} castShadow>
            <boxGeometry args={[0.46, 0.48, 0.44]} />
            <meshStandardMaterial color={isDark ? '#8e623d' : '#b7895c'} roughness={0.78} />
          </mesh>
          {/* Tape strip */}
          <mesh position={[0.08, 0.483, 0]}>
            <boxGeometry args={[0.465, 0.005, 0.1]} />
            <meshStandardMaterial color="#d6b287" />
          </mesh>
          <mesh position={[0.08, 0.24, 0.223]}>
            <planeGeometry args={[0.24, 0.24]} />
            <meshStandardMaterial color="#f5f1e9" />
          </mesh>
          {qrData.map((bit, idx) =>
            bit ? (
              <mesh
                key={idx}
                position={[
                  0.08 + ((idx % 5) - 2) * 0.038,
                  0.24 + (2 - Math.floor(idx / 5)) * 0.038,
                  0.226
                ]}
              >
                <planeGeometry args={[0.028, 0.028]} />
                <meshStandardMaterial color="#191b20" />
              </mesh>
            ) : null
          )}
          {/* Smaller companion box beside it */}
          <mesh position={[-0.22, 0.13, 0.06]} castShadow>
            <boxGeometry args={[0.22, 0.26, 0.24]} />
            <meshStandardMaterial color={isDark ? '#9e6f47' : '#c6986a'} roughness={0.8} />
          </mesh>
        </group>

        {/* === STOP 05: HOSTEL MANAGEMENT SPECTRUM & CAMPUS MODEL === */}
        <group
          position={[-0.58, 0.85, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(5);
          }}
          onPointerOver={() => setHoveredObj(5)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.58, 0.46, 0.38]} />
            <meshStandardMaterial color="#c9c4bb" metalness={0.35} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.25, 0.193]}>
            <planeGeometry args={[0.48, 0.34]} />
            <meshStandardMaterial color="#101319" />
          </mesh>
          {[-0.16, -0.06, 0.04, 0.14].map((wx, c) =>
            [0.18, 0.31].map((wy, r) => (
              <mesh key={`${c}-${r}`} position={[wx, wy, 0.197]}>
                <planeGeometry args={[0.075, 0.085]} />
                <meshStandardMaterial
                  color="#ffdca8"
                  emissive={accentColor}
                  emissiveIntensity={activeStop === 5 || hoveredObj === 5 ? 1.5 : 0.85}
                />
              </mesh>
            ))
          )}
        </group>
      </group>

      {/* Wall Framed System Pinboard with Connected Note Struts */}
      <group
        position={[-2.99, 2.02, -1.78]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(5);
        }}
        onPointerOver={() => setHoveredObj(5)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh>
          <boxGeometry args={[1.58, 0.94, 0.05]} />
          <meshStandardMaterial color={woodColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.4, 0.78]} />
          <meshStandardMaterial color={isDark ? '#543d28' : '#c69e74'} roughness={0.9} />
        </mesh>
        {PINBOARD_NODES.map(([px, py], i) => (
          <mesh key={i} position={[px, py, 0.045]}>
            <planeGeometry args={[0.16, 0.2]} />
            <meshStandardMaterial color={i % 2 === 0 ? accentColor : '#6994c9'} />
          </mesh>
        ))}
        {/* Wireframe Connector Strings between Pins */}
        {PINBOARD_NODES.slice(0, -1).map(([px, py], i) => {
          const [nx, ny] = PINBOARD_NODES[i + 1];
          const mx = (px + nx) / 2;
          const my = (py + ny) / 2;
          const len = Math.hypot(nx - px, ny - py);
          const ang = Math.atan2(ny - py, nx - px);
          return (
            <mesh key={i} position={[mx, my, 0.05]} rotation={[0, 0, ang]}>
              <planeGeometry args={[len, 0.012]} />
              <meshBasicMaterial color="#efe9dd" opacity={0.75} transparent />
            </mesh>
          );
        })}
      </group>

      {/* === STOP 07: CAREBRIDGE VERTICAL HOLOGRAPHIC DOORWAY PORTAL (cleanly separated from clock) === */}
      <group
        position={[-0.36, 1.42, -2.96]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(7);
        }}
        onPointerOver={() => setHoveredObj(7)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh castShadow>
          <boxGeometry args={[0.8, 2.35, 0.09]} />
          <meshStandardMaterial color={woodColor} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[0.66, 2.15]} />
          <meshStandardMaterial color="#0b0d12" roughness={0.18} />
        </mesh>
        {/* Dotted Golden Hologram Helix */}
        <group ref={hologramRef}>
          {hologramDots.map(([dx, dy, dz], idx) => (
            <mesh key={idx} position={[dx, dy, dz]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <meshBasicMaterial color={accentColor} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === BACK-RIGHT STUDIO WORKBENCH DESK === */}
      <group position={[1.25, 0, -1.75]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.1, 1.05]} />
          <meshStandardMaterial color={woodColor} roughness={0.46} />
        </mesh>
        {[
          [-1.18, 0.55, 0.42],
          [1.18, 0.55, 0.42],
          [-1.18, 0.55, -0.42],
          [1.18, 0.55, -0.42]
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.035, 0.03, 1.1, 12]} />
            <meshStandardMaterial color={isDark ? '#c9c4bc' : '#dcd6cd'} metalness={0.35} roughness={0.4} />
          </mesh>
        ))}

        {/* === STOP 09: 3 INTERACTIVE SLIDING WOODEN DRAWERS === */}
        {[
          { ref: drawer0Ref, x: -0.78, color: '#d48653', idx: 0 },
          { ref: drawer1Ref, x: 0, color: '#6b94c9', idx: 1 },
          { ref: drawer2Ref, x: 0.78, color: '#78b06d', idx: 2 }
        ].map(({ ref, x, color, idx }) => (
          <group
            key={idx}
            ref={ref}
            position={[x, 0.95, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStop(9);
            }}
            onPointerOver={() => setHoveredObj(9)}
            onPointerOut={() => setHoveredObj(null)}
          >
            <mesh position={[0, 0, 0.14]} castShadow>
              <boxGeometry args={[0.72, 0.28, 0.68]} />
              <meshStandardMaterial color={woodColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.04, 0.485]}>
              <planeGeometry args={[0.26, 0.09]} />
              <meshStandardMaterial color="#f5f1e9" />
            </mesh>
            <mesh position={[-0.09, 0.04, 0.49]}>
              <planeGeometry args={[0.045, 0.055]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, -0.06, 0.5]}>
              <boxGeometry args={[0.26, 0.024, 0.03]} />
              <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        ))}

        {/* 3 Pastel Desk Organizer Trays (Exact Hardhik detail) */}
        {[
          { x: -0.96, c: '#e08e5c' },
          { x: -0.68, c: '#6b94c9' },
          { x: -0.4, c: '#78b06d' }
        ].map((tray, idx) => (
          <group key={idx} position={[tray.x, 1.22, 0.25]}>
            <mesh>
              <boxGeometry args={[0.22, 0.05, 0.24]} />
              <meshStandardMaterial color="#dfd9cf" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.028, 0.04]}>
              <boxGeometry args={[0.14, 0.02, 0.1]} />
              <meshStandardMaterial color={tray.c} roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* === STOP 04: PREDICTIVE MAINT CNC ARM ON LEFT OF DESK === */}
        <group
          position={[-0.78, 1.2, -0.14]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(4);
          }}
          onPointerOver={() => setHoveredObj(4)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.5, 0.12, 0.38]} />
            <meshStandardMaterial color="#2a2d36" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[-0.18, 0.26, 0]}>
            <boxGeometry args={[0.06, 0.34, 0.08]} />
            <meshStandardMaterial color="#e8e2d8" roughness={0.35} />
          </mesh>
          <mesh position={[0.18, 0.26, 0]}>
            <boxGeometry args={[0.06, 0.34, 0.08]} />
            <meshStandardMaterial color="#e8e2d8" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.43, 0]}>
            <boxGeometry args={[0.46, 0.07, 0.1]} />
            <meshStandardMaterial color={accentColor} roughness={0.38} />
          </mesh>
          <mesh ref={spindleRef} position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.042, 0.012, 0.22, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>

        {/* === STOP 06: AI ANSWER AUDITOR LAPTOP IN CENTER === */}
        <group
          position={[0.04, 1.2, 0.06]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(6);
          }}
          onPointerOver={() => setHoveredObj(6)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.02, 0.08]} castShadow>
            <boxGeometry args={[0.6, 0.032, 0.42]} />
            <meshStandardMaterial color="#d5d1ca" metalness={0.55} roughness={0.32} />
          </mesh>
          {/* Dark keyboard inset */}
          <mesh position={[0, 0.038, 0.03]}>
            <planeGeometry args={[0.48, 0.2]} />
            <meshStandardMaterial color="#23262e" />
          </mesh>
          <group position={[0, 0.22, -0.14]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.6, 0.4, 0.024]} />
              <meshStandardMaterial color="#d5d1ca" metalness={0.55} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0, 0.014]}>
              <planeGeometry args={[0.55, 0.35]} />
              <meshStandardMaterial
                color="#12141b"
                emissive="#1a1f2c"
                emissiveIntensity={activeStop === 6 || hoveredObj === 6 ? 1.5 : 0.75}
              />
            </mesh>
            <mesh position={[-0.08, 0.07, 0.018]}>
              <planeGeometry args={[0.28, 0.026]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
            </mesh>
            <mesh position={[-0.04, 0.0, 0.018]}>
              <planeGeometry args={[0.36, 0.02]} />
              <meshStandardMaterial color="#efe9dd" emissive="#efe9dd" emissiveIntensity={0.65} />
            </mesh>
          </group>
        </group>

        {/* === STOP 02: NEUROML STUDIO 3D BCC CRYSTAL LATTICE === */}
        <group
          position={[0.76, 1.56, 0.08]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(2);
          }}
          onPointerOver={() => setHoveredObj(2)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Stepped Walnut & Brass Base */}
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.24, 0.27, 0.05, 24]} />
            <meshStandardMaterial color="#3b2b20" metalness={0.45} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <cylinderGeometry args={[0.17, 0.19, 0.03, 22]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
          <group ref={neuralRef}>
            {/* Lattice Frame Cube Struts */}
            <mesh>
              <boxGeometry args={[0.36, 0.36, 0.36]} />
              <meshStandardMaterial color="#d4af37" wireframe transparent opacity={0.55} />
            </mesh>
            {CRYSTAL_NODES.map(([nx, ny, nz, isCore], idx) => (
              <mesh key={idx} position={[nx, ny, nz]} castShadow>
                <sphereGeometry args={[isCore ? 0.068 : 0.044, 14, 14]} />
                <meshStandardMaterial
                  color={isCore ? '#efe9dd' : accentColor}
                  emissive={accentColor}
                  emissiveIntensity={
                    activeStop === 2 || hoveredObj === 2 ? (isCore ? 1.8 : 1.1) : isCore ? 1.2 : 0.45
                  }
                  roughness={0.25}
                  metalness={0.35}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* Warm Conical Desk Lamp casting Spotlight */}
        <group position={[1.08, 1.2, -0.32]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.06, 18]} />
            <meshStandardMaterial color="#2a2826" metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <coneGeometry args={[0.24, 0.22, 22, 1, true]} />
            <meshStandardMaterial
              color={accentColor}
              emissive="#ff9f5a"
              emissiveIntensity={isDark ? 1.15 : 0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshBasicMaterial color="#fff3dc" />
          </mesh>
        </group>
      </group>

      {/* Wall Clock (cleanly separated right of doorway) */}
      <group position={[0.45, 2.66, -2.99]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.05, 24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <circleGeometry args={[0.22, 24]} />
          <meshStandardMaterial color="#f5f1e9" />
        </mesh>
        <mesh position={[0.04, 0.04, 0.035]} rotation={[0, 0, -0.6]}>
          <boxGeometry args={[0.02, 0.12, 0.01]} />
          <meshStandardMaterial color="#191b20" />
        </mesh>
        <mesh ref={secondHandRef} position={[0, 0, 0.04]}>
          <boxGeometry args={[0.012, 0.16, 0.01]} />
          <meshStandardMaterial color={accentColor} />
        </mesh>
      </group>

      {/* Curved Catenary Floating Shelf + Rolling Orb + Hanging Light Drop */}
      <group position={[1.32, 0, -2.84]}>
        {shelfSegments.map((seg, i) => (
          <mesh key={i} position={[seg.x, seg.y, 0]} rotation={[0, 0, seg.rotZ]} castShadow>
            <boxGeometry args={[0.21, 0.045, 0.28]} />
            <meshStandardMaterial color={woodColor} roughness={0.52} />
          </mesh>
        ))}
        {/* Hanging drop bead under shelf curve */}
        <mesh position={[0, 2.15, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.34, 8]} />
          <meshStandardMaterial color="#4a4038" />
        </mesh>
        <mesh position={[0, 1.98, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.9} />
        </mesh>
        <mesh ref={sphereShelfRef} position={[0, 2.43, 0]} castShadow>
          <sphereGeometry args={[0.12, 22, 22]} />
          <meshStandardMaterial color={accentColor} roughness={0.32} metalness={0.22} />
        </mesh>
      </group>

      {/* === STOP 01: AGRISHIELD AI CROP PAD + FREE-FLYING STUDIO DRONE === */}
      <group
        position={[-0.38, 0, 1.3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => setHoveredObj(1)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.34, 0.37, 0.04, 24]} />
          <meshStandardMaterial color="#2f5233" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.31, 0.35, 32]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} />
        </mesh>
      </group>

      {/* Projected Floor Scan Ring directly beneath flying Drone */}
      <group ref={droneGroundRef} position={[-0.38, 0.025, 1.3]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.28, 28]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Independent Autonomous & Controllable Quadcopter Drone */}
      <group
        ref={droneRef}
        position={[-0.38, 1.28, 1.3]}
        scale={[0.88, 0.88, 0.88]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => setHoveredObj(1)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.075, 0.2]} />
          <meshStandardMaterial color="#22252e" roughness={0.4} />
        </mesh>
        {/* Front Navigation LED */}
        <mesh position={[0, 0.01, 0.11]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.6} />
        </mesh>
        {[
          [-0.22, 0.04, -0.22],
          [0.22, 0.04, -0.22],
          [-0.22, 0.04, 0.22],
          [0.22, 0.04, 0.22]
        ].map((pos, idx) => (
          <group key={idx} position={pos as [number, number, number]}>
            <mesh
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
            >
              <boxGeometry args={[0.24, 0.01, 0.025]} />
              <meshStandardMaterial color={accentColor} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <torusGeometry args={[0.13, 0.008, 8, 20]} />
              <meshStandardMaterial color="#707885" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.38, 0]}>
          <coneGeometry args={[0.38, 0.68, 22, 1, true]} />
          <meshBasicMaterial
            ref={droneBeamMatRef}
            color="#00e5ff"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* === STOP 03: FALL DETECTION RADAR SWEEP MAT & TURRET === */}
      <group
        position={[1.05, 0, 1.65]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(3);
        }}
        onPointerOver={() => setHoveredObj(3)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.92, 40]} />
          <meshStandardMaterial color="#16171c" roughness={0.68} />
        </mesh>
        {/* Outer & inner concentric radar range rings */}
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.87, 0.91, 40]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.75} />
        </mesh>
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.58, 36]} />
          <meshBasicMaterial color="#4b4d56" />
        </mesh>
        {/* Radial Crosshairs across Radar Mat */}
        {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang, idx) => (
          <mesh key={idx} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, ang]}>
            <planeGeometry args={[1.74, 0.012]} />
            <meshBasicMaterial color="#4b4d56" opacity={0.65} transparent />
          </mesh>
        ))}
        {/* Rotating Peach Radar Sweep Sector */}
        <mesh ref={sweepRef} position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.86, 24, 0, Math.PI / 5]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>

        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.22, 20]} />
          <meshStandardMaterial color="#e8e3d9" roughness={0.35} />
        </mesh>
        <group ref={sensorRef} position={[0, 0.36, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.24, 0.24]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.06, 0.14]}>
            <cylinderGeometry args={[0.06, 0.06, 0.12, 16]} />
            <meshStandardMaterial color="#252830" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.06, 0.21]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.25} />
          </mesh>
        </group>
      </group>

      {/* === INTERACTIVE DRIVABLE ROVER BOT === */}
      <group ref={roverGroupRef} position={[-1.95, 0, 1.95]} rotation={[0, 0.72, 0]}>
        <mesh position={[0, 0.19, 0]} castShadow>
          <boxGeometry args={[0.48, 0.18, 0.66]} />
          <meshStandardMaterial color="#efe9dd" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.32, -0.08]} castShadow>
          <boxGeometry args={[0.38, 0.1, 0.36]} />
          <meshStandardMaterial color={woodColor} roughness={0.7} />
        </mesh>
        <mesh position={[-0.08, 0.4, -0.08]}>
          <dodecahedronGeometry args={[0.07]} />
          <meshStandardMaterial color="#d48653" />
        </mesh>
        <mesh position={[0.08, 0.4, -0.1]}>
          <dodecahedronGeometry args={[0.07]} />
          <meshStandardMaterial color="#4e80a8" />
        </mesh>
        <mesh position={[0, 0.32, 0.18]}>
          <cylinderGeometry args={[0.08, 0.09, 0.09, 16]} />
          <meshStandardMaterial color="#252830" metalness={0.6} />
        </mesh>
        <mesh position={[-0.12, 0.19, 0.34]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0.12, 0.19, 0.34]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.5} />
        </mesh>
        {[
          [-0.25, 0.09, 0.22],
          [0.25, 0.09, 0.22],
          [-0.25, 0.09, -0.22],
          [0.25, 0.09, -0.22]
        ].map((wp, idx) => (
          <mesh key={idx} position={wp as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.06, 16]} />
            <meshStandardMaterial color="#1f2026" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const IsometricRoomCanvas: React.FC<IsometricRoomCanvasProps> = (props) => {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [9.5, 6.65, 9.5], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      className="h-full w-full"
    >
      <RoomInterior {...props} />
    </Canvas>
  );
};
