import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface DriveControlsInput {
  forward: number;
  turn: number;
  hopTrigger: number;
}

interface IsometricRoomCanvasProps {
  activeStop: number; // 0 = Hero, 1..8 = Projects, 9 = Drawers, 10 = Milestones, 11 = Outro
  openDrawerIdx: number | null; // 0, 1, 2
  theme: 'dark' | 'light';
  driveMode: boolean;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
}

const STOP_FRAMING_DESKTOP: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [8.8, 6.2, 8.8], target: [-1.85, 1.35, 0.25] }, // 0 Hero: overview offset right
  { pos: [2.8, 2.6, 5.2], target: [-0.95, 0.65, 1.85] }, // 1 AgriShield Drone
  { pos: [4.8, 2.9, 2.4], target: [1.85, 1.65, -0.5] },  // 2 NeuroML Sphere
  { pos: [4.4, 2.7, 5.0], target: [1.0, 0.72, 1.6] },    // 3 Fall Detection Tracking Rig
  { pos: [3.2, 2.8, 1.4], target: [0.45, 1.48, -1.75] }, // 4 Predictive Maint CNC
  { pos: [1.4, 2.9, 1.7], target: [-2.15, 1.7, -1.35] }, // 5 Hostel Maquette & Pinboard
  { pos: [3.6, 2.7, 1.6], target: [1.28, 1.48, -1.25] }, // 6 AI Answer Auditor Laptop
  { pos: [2.4, 2.9, 1.2], target: [-0.05, 1.75, -2.55] }, // 7 CareBridge Doorway Display
  { pos: [1.5, 2.7, 1.1], target: [-1.55, 1.42, -2.25] }, // 8 MediConnect QR Parcel
  { pos: [2.1, 2.1, 2.1], target: [1.1, 0.96, -1.05] },  // 9 The Drawers
  { pos: [1.9, 2.8, 1.8], target: [-1.75, 1.55, -2.15] }, // 10 Studio Milestones / Trophy
  { pos: [9.6, 7.2, 9.6], target: [0.0, 1.35, 0.0] }     // 11 Outro Pullback
];

const STOP_FRAMING_MOBILE: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [10.4, 8.2, 10.4], target: [0.05, 0.15, 0.05] }, // 0 Hero docked upper
  { pos: [3.4, 3.3, 6.0], target: [-0.95, 0.25, 1.85] },
  { pos: [5.4, 3.5, 3.1], target: [1.85, 1.15, -0.5] },
  { pos: [5.1, 3.3, 5.8], target: [1.0, 0.3, 1.6] },
  { pos: [3.8, 3.4, 2.2], target: [0.45, 1.0, -1.75] },
  { pos: [2.1, 3.4, 2.4], target: [-2.15, 1.2, -1.35] },
  { pos: [4.2, 3.3, 2.4], target: [1.28, 1.0, -1.25] },
  { pos: [3.1, 3.4, 2.0], target: [-0.05, 1.25, -2.55] },
  { pos: [2.3, 3.2, 1.9], target: [-1.55, 0.95, -2.25] },
  { pos: [2.8, 2.7, 2.9], target: [1.1, 0.65, -1.05] },
  { pos: [2.6, 3.3, 2.6], target: [-1.75, 1.1, -2.15] },
  { pos: [10.6, 8.2, 10.6], target: [0.0, 0.4, 0.0] }
];

const RoomInterior: React.FC<{
  activeStop: number;
  openDrawerIdx: number | null;
  theme: 'dark' | 'light';
  driveMode: boolean;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
}> = ({
  activeStop,
  openDrawerIdx,
  theme,
  driveMode,
  driveInputRef,
  reducedMotion,
  onSelectStop
}) => {
  const { camera, size, gl } = useThree();
  const isDark = theme === 'dark';

  const lookAtVec = useRef(new THREE.Vector3(-1.85, 1.35, 0.25));
  const targetPos = useRef(new THREE.Vector3(8.8, 6.2, 8.8));
  const targetLook = useRef(new THREE.Vector3(-1.85, 1.35, 0.25));

  // Interactive prop refs
  const droneRef = useRef<THREE.Group | null>(null);
  const rotorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const neuralRef = useRef<THREE.Group | null>(null);
  const ringARef = useRef<THREE.Mesh | null>(null);
  const ringBRef = useRef<THREE.Mesh | null>(null);
  const sensorRef = useRef<THREE.Group | null>(null);
  const spindleRef = useRef<THREE.Mesh | null>(null);
  const secondHandRef = useRef<THREE.Mesh | null>(null);
  const sphereShelfRef = useRef<THREE.Mesh | null>(null);
  const drawer0Ref = useRef<THREE.Group | null>(null);
  const drawer1Ref = useRef<THREE.Group | null>(null);
  const drawer2Ref = useRef<THREE.Group | null>(null);

  // Rover interactive state
  const roverGroupRef = useRef<THREE.Group | null>(null);
  const roverState = useRef({
    x: -1.85,
    z: 0.95,
    yaw: 0.65,
    hopVy: 0,
    hopY: 0,
    lastHopTrigger: 0
  });
  const keysPressed = useRef<Record<string, boolean>>({});
  const [hoveredObj, setHoveredObj] = useState<number | null>(null);

  useEffect(() => {
    gl.domElement.style.cursor = hoveredObj !== null ? 'pointer' : 'auto';
    return () => {
      gl.domElement.style.cursor = 'auto';
    };
  }, [hoveredObj, gl]);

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

  const qrData = useMemo(() => {
    // 5x5 deterministic geometric QR pattern for Health Passport parcel
    return [
      1, 1, 1, 0, 1,
      1, 0, 1, 1, 0,
      1, 1, 1, 0, 1,
      0, 1, 0, 1, 1,
      1, 0, 1, 1, 1
    ];
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const isMobile = size.width < 768;

    // 1. Update Rover Driving Physics
    if (roverGroupRef.current) {
      if (driveMode) {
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

      // Gravity for Hop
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

    // 2. Camera Choreography
    if (driveMode) {
      targetPos.current.set(
        roverState.current.x + 5.2,
        4.6,
        roverState.current.z + 5.2
      );
      targetLook.current.set(roverState.current.x, 0.5, roverState.current.z);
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

    // 3. Ambient Object Animations
    if (!reducedMotion) {
      if (droneRef.current) {
        droneRef.current.position.y = 0.68 + Math.sin(t * 2.1) * 0.055;
        droneRef.current.rotation.z = Math.sin(t * 1.4) * 0.03;
      }
      rotorRefs.current.forEach((r) => {
        if (r) r.rotation.y += dt * 18;
      });
      if (neuralRef.current) {
        neuralRef.current.rotation.y = t * 0.45;
      }
      if (ringARef.current) {
        ringARef.current.rotation.z = t * 0.65;
        ringARef.current.rotation.x = Math.sin(t * 0.4) * 0.4 + 0.6;
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.y = -t * 0.55;
        ringBRef.current.rotation.z = -0.7;
      }
      if (sensorRef.current) {
        sensorRef.current.rotation.y = Math.sin(t * 0.9) * 0.65;
      }
      if (spindleRef.current) {
        spindleRef.current.position.y = 1.46 + Math.sin(t * 3.1) * 0.04;
        spindleRef.current.rotation.y += dt * 8;
      }
      if (secondHandRef.current) {
        secondHandRef.current.rotation.z = -t * 0.55;
      }
      if (sphereShelfRef.current) {
        sphereShelfRef.current.position.x = 1.25 + Math.sin(t * 0.7) * 0.45;
      }
    }

    // Smoothly pull out active desk drawer when at Stop 9 or openDrawerIdx is set
    const d0Target = openDrawerIdx === 0 ? 0.24 : 0;
    const d1Target = openDrawerIdx === 1 ? 0.24 : 0;
    const d2Target = openDrawerIdx === 2 ? 0.24 : 0;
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

  // Room Material Palette synced with dark/light theme
  const floorColor = isDark ? '#543c29' : '#dfbe95';
  const wallColor = isDark ? '#271e1f' : '#e8decb';
  const wallBackColor = isDark ? '#2f2424' : '#efe7d7';
  const woodColor = isDark ? '#9a6539' : '#d29e68';
  const accentColor = isDark ? '#e08e5c' : '#9a4c24';

  return (
    <group>
      {/* Warm Room Illumination */}
      <ambientLight intensity={isDark ? 0.52 : 1.1} color={isDark ? '#ffe8d4' : '#fff9f0'} />
      <hemisphereLight
        args={[isDark ? '#ffd9b8' : '#ffffff', isDark ? '#1a1514' : '#cbbca6', isDark ? 0.65 : 0.9]}
      />
      <directionalLight
        position={[6, 9, 5]}
        intensity={isDark ? 1.15 : 1.6}
        color={isDark ? '#ffd6b0' : '#fff8ed'}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {/* Glowing Peach Desk Lamp Pool */}
      <pointLight
        position={[2.35, 1.95, -1.65]}
        intensity={isDark ? 4.2 : 1.5}
        distance={6.5}
        color="#ffaa70"
      />
      {/* Soft Window Moonlight / Sunlight */}
      <pointLight
        position={[-2.2, 2.3, 0.35]}
        intensity={isDark ? 1.1 : 1.9}
        distance={5.5}
        color={isDark ? '#7da6e8' : '#ffe2b0'}
      />

      {/* === ROOM SHELL: WOOD FLOOR + TWO ISOMETRIC WALLS + BASEBOARD === */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.12, 6.4]} />
        <meshStandardMaterial color={floorColor} roughness={0.68} metalness={0.06} />
      </mesh>
      {/* Subtle plank grooves */}
      {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((x) => (
        <mesh key={x} position={[x, 0.002, 0]} receiveShadow>
          <boxGeometry args={[0.02, 0.004, 6.38]} />
          <meshStandardMaterial color={isDark ? '#3a281b' : '#c7a47b'} roughness={0.9} />
        </mesh>
      ))}

      {/* Back Wall (-Z) */}
      <mesh position={[0, 1.95, -3.12]} receiveShadow>
        <boxGeometry args={[6.4, 4.02, 0.16]} />
        <meshStandardMaterial color={wallBackColor} roughness={0.85} />
      </mesh>
      {/* Left Wall (-X) */}
      <mesh position={[-3.12, 1.95, 0]} receiveShadow>
        <boxGeometry args={[0.16, 4.02, 6.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* Cream Baseboards */}
      <mesh position={[0, 0.12, -3.02]}>
        <boxGeometry args={[6.25, 0.24, 0.04]} />
        <meshStandardMaterial color={isDark ? '#8e847b' : '#f7f1e6'} roughness={0.7} />
      </mesh>
      <mesh position={[-3.02, 0.12, 0]}>
        <boxGeometry args={[0.04, 0.24, 6.25]} />
        <meshStandardMaterial color={isDark ? '#8e847b' : '#f7f1e6'} roughness={0.7} />
      </mesh>

      {/* === WINDOW WITH MOON/SUN ON LEFT WALL === */}
      <group position={[-3.02, 2.05, 0.4]}>
        <mesh>
          <boxGeometry args={[0.08, 1.48, 1.48]} />
          <meshStandardMaterial color={isDark ? '#c9c1b6' : '#f7f0e4'} roughness={0.5} />
        </mesh>
        <mesh position={[0.03, 0, 0]}>
          <boxGeometry args={[0.04, 1.32, 1.32]} />
          <meshStandardMaterial
            color={isDark ? '#0e1b38' : '#f8e6cb'}
            emissive={isDark ? '#0a1630' : '#ffcf8f'}
            emissiveIntensity={isDark ? 0.65 : 0.4}
          />
        </mesh>
        {/* Cross Mullions */}
        <mesh position={[0.055, 0, 0]}>
          <boxGeometry args={[0.03, 1.34, 0.05]} />
          <meshStandardMaterial color={isDark ? '#d8d0c6' : '#ffffff'} />
        </mesh>
        <mesh position={[0.055, 0, 0]}>
          <boxGeometry args={[0.03, 0.05, 1.34]} />
          <meshStandardMaterial color={isDark ? '#d8d0c6' : '#ffffff'} />
        </mesh>
        {/* Moon / Sun Orb */}
        <mesh position={[0.05, 0.24, -0.22]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial
            color={isDark ? '#fff5dc' : '#ffae63'}
            emissive={isDark ? '#ffeec2' : '#ff9944'}
            emissiveIntensity={1.1}
          />
        </mesh>
        {/* Windowsill */}
        <mesh position={[0.12, -0.78, 0]}>
          <boxGeometry args={[0.24, 0.06, 1.62]} />
          <meshStandardMaterial color={isDark ? '#d5ccc0' : '#f5eee2'} roughness={0.55} />
        </mesh>
      </group>

      {/* === POTTED STUDIO PLANT IN FRONT-LEFT CORNER === */}
      <group position={[-2.52, 0, 1.35]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.16, 0.4, 16]} />
          <meshStandardMaterial color="#b35c33" roughness={0.75} />
        </mesh>
        {[-0.25, 0, 0.25, 0.42, -0.4].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.sin(ang) * 0.14, 0.56 + (i % 2) * 0.14, Math.cos(ang) * 0.12]}
            rotation={[ang * 0.7, i * 1.1, ang * 0.6]}
            castShadow
          >
            <boxGeometry args={[0.14, 0.36, 0.025]} />
            <meshStandardMaterial color="#3c6e37" roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* === LEFT CREDENZA CABINET + WALL PINBOARD + TROPHY === */}
      <group position={[-1.75, 0, -2.15]} rotation={[0, Math.PI / 2, 0]}>
        {/* Credenza Body */}
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.78, 0.62]} />
          <meshStandardMaterial color={woodColor} roughness={0.55} />
        </mesh>
        {/* Legs */}
        {[
          [-0.85, 0.06, 0.24],
          [0.85, 0.06, 0.24],
          [-0.85, 0.06, -0.24],
          [0.85, 0.06, -0.24]
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.03, 0.02, 0.14, 10]} />
            <meshStandardMaterial color={woodColor} />
          </mesh>
        ))}

        {/* === STOP 10: GOLDEN TROPHY CUP ON CREDENZA === */}
        <group
          position={[0.18, 0.85, 0.02]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(10);
          }}
          onPointerOver={() => setHoveredObj(10)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.18, 0.1, 0.18]} />
            <meshStandardMaterial color="#3a281d" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.14, 0.07, 0.24, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>

        {/* === STOP 08: MEDICONNECT QR HEALTH PASSPORT PARCEL === */}
        <group
          position={[0.62, 0.85, -0.02]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(8);
          }}
          onPointerOver={() => setHoveredObj(8)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.48, 0.48, 0.42]} />
            <meshStandardMaterial color={isDark ? '#8e623d' : '#b7895c'} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.24, 0.215]}>
            <planeGeometry args={[0.26, 0.26]} />
            <meshStandardMaterial color="#f5f1e9" />
          </mesh>
          {qrData.map((bit, idx) =>
            bit ? (
              <mesh
                key={idx}
                position={[((idx % 5) - 2) * 0.042, 0.24 + (2 - Math.floor(idx / 5)) * 0.042, 0.218]}
              >
                <planeGeometry args={[0.032, 0.032]} />
                <meshStandardMaterial color="#191b20" />
              </mesh>
            ) : null
          )}
        </group>

        {/* === STOP 05: HOSTEL MANAGEMENT ARCHITECTURAL MAQUETTE === */}
        <group
          position={[-0.55, 0.85, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(5);
          }}
          onPointerOver={() => setHoveredObj(5)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.56, 0.48, 0.38]} />
            <meshStandardMaterial color="#2a2d36" roughness={0.45} metalness={0.2} />
          </mesh>
          {[-0.16, 0, 0.16].map((wx, c) =>
            [0.14, 0.32].map((wy, r) => (
              <mesh key={`${c}-${r}`} position={[wx, wy, 0.195]}>
                <planeGeometry args={[0.09, 0.1]} />
                <meshStandardMaterial
                  color="#ffdca8"
                  emissive={accentColor}
                  emissiveIntensity={activeStop === 5 || hoveredObj === 5 ? 1.4 : 0.7}
                />
              </mesh>
            ))
          )}
        </group>
      </group>

      {/* Wall Framed System Pinboard above Credenza */}
      <group
        position={[-2.99, 2.02, -1.75]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(5);
        }}
        onPointerOver={() => setHoveredObj(5)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh>
          <boxGeometry args={[1.55, 0.92, 0.05]} />
          <meshStandardMaterial color={woodColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.38, 0.76]} />
          <meshStandardMaterial color={isDark ? '#5a432f' : '#c69e74'} roughness={0.9} />
        </mesh>
        {[
          [-0.4, 0.15],
          [-0.1, -0.15],
          [0.25, 0.18],
          [0.45, -0.12]
        ].map(([px, py], i) => (
          <mesh key={i} position={[px, py, 0.045]}>
            <planeGeometry args={[0.16, 0.2]} />
            <meshStandardMaterial color={i % 2 === 0 ? accentColor : '#efe9dd'} />
          </mesh>
        ))}
      </group>

      {/* === STOP 07: CAREBRIDGE VERTICAL HEALTH MONITOR BY DOORWAY === */}
      <group
        position={[-0.08, 1.42, -2.96]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(7);
        }}
        onPointerOver={() => setHoveredObj(7)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh castShadow>
          <boxGeometry args={[0.88, 2.35, 0.09]} />
          <meshStandardMaterial color={woodColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[0.72, 2.15]} />
          <meshStandardMaterial color="#0d1118" roughness={0.2} />
        </mesh>
        {/* Glowing Healthcare Pulse Helix Bars */}
        {[-0.45, -0.22, 0, 0.22, 0.45].map((py, idx) => (
          <mesh key={idx} position={[0, py, 0.06]} scale={[1 - Math.abs(idx - 2) * 0.22, 1, 1]}>
            <planeGeometry args={[0.42, 0.045]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={activeStop === 7 || hoveredObj === 7 ? 1.8 : 0.95}
            />
          </mesh>
        ))}
      </group>

      {/* === BACK-RIGHT STUDIO WORKBENCH DESK + DRAWERS + WALL CLOCK + SHELF === */}
      <group position={[1.25, 0, -1.75]}>
        {/* Desktop Slab */}
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.1, 1.05]} />
          <meshStandardMaterial color={woodColor} roughness={0.48} />
        </mesh>
        {/* Desk Legs */}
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

        {/* === STOP 09: 3 INTERACTIVE SLIDING DRAWERS === */}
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
            {/* White Label Tag */}
            <mesh position={[0, 0.04, 0.485]}>
              <planeGeometry args={[0.24, 0.09]} />
              <meshStandardMaterial color="#f5f1e9" />
            </mesh>
            {/* Color accent stripe inside label */}
            <mesh position={[-0.08, 0.04, 0.49]}>
              <planeGeometry args={[0.04, 0.05]} />
              <meshStandardMaterial color={color} />
            </mesh>
            {/* Brass Handle */}
            <mesh position={[0, -0.06, 0.5]}>
              <boxGeometry args={[0.24, 0.025, 0.03]} />
              <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        ))}

        {/* === STOP 04: PREDICTIVE MAINTENANCE CNC RIG ON LEFT OF DESK === */}
        <group
          position={[-0.8, 1.2, -0.08]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(4);
          }}
          onPointerOver={() => setHoveredObj(4)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Base plate */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.52, 0.12, 0.42]} />
            <meshStandardMaterial color="#2a2d36" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Gantry Columns & Bridge */}
          <mesh position={[-0.2, 0.28, 0]}>
            <boxGeometry args={[0.06, 0.36, 0.08]} />
            <meshStandardMaterial color="#d9d4cb" metalness={0.4} />
          </mesh>
          <mesh position={[0.2, 0.28, 0]}>
            <boxGeometry args={[0.06, 0.36, 0.08]} />
            <meshStandardMaterial color="#d9d4cb" metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.48, 0.07, 0.1]} />
            <meshStandardMaterial color={accentColor} roughness={0.4} />
          </mesh>
          {/* Rotating CNC Spindle */}
          <mesh ref={spindleRef} position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.045, 0.012, 0.22, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>

        {/* === STOP 06: AI ANSWER AUDITOR LAPTOP IN DESK CENTER === */}
        <group
          position={[0.03, 1.2, 0.04]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(6);
          }}
          onPointerOver={() => setHoveredObj(6)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Base Keyboard Deck */}
          <mesh position={[0, 0.02, 0.08]} castShadow>
            <boxGeometry args={[0.58, 0.035, 0.42]} />
            <meshStandardMaterial color="#cfcbc4" metalness={0.55} roughness={0.35} />
          </mesh>
          {/* Screen Lid */}
          <group position={[0, 0.21, -0.14]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.58, 0.38, 0.025]} />
              <meshStandardMaterial color="#cfcbc4" metalness={0.55} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <planeGeometry args={[0.53, 0.33]} />
              <meshStandardMaterial
                color="#14171f"
                emissive="#1a1f2c"
                emissiveIntensity={activeStop === 6 || hoveredObj === 6 ? 1.5 : 0.7}
              />
            </mesh>
            {/* Glowing Verdict Bar lines on screen */}
            <mesh position={[-0.08, 0.07, 0.018]}>
              <planeGeometry args={[0.28, 0.025]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[-0.04, 0.0, 0.018]}>
              <planeGeometry args={[0.36, 0.02]} />
              <meshStandardMaterial color="#efe9dd" emissive="#efe9dd" emissiveIntensity={0.6} />
            </mesh>
          </group>
        </group>

        {/* === STOP 02: NEUROML STUDIO NEURAL ORB / GIMBAL ON RIGHT OF DESK === */}
        <group
          position={[0.75, 1.56, 0.05]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(2);
          }}
          onPointerOver={() => setHoveredObj(2)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Base Pedestal */}
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.18, 0.22, 0.08, 20]} />
            <meshStandardMaterial color="#3b2b20" metalness={0.4} roughness={0.45} />
          </mesh>
          <group ref={neuralRef}>
            <mesh>
              <icosahedronGeometry args={[0.18, 1]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={activeStop === 2 || hoveredObj === 2 ? 1.6 : 0.85}
                roughness={0.2}
                metalness={0.4}
              />
            </mesh>
            <mesh ref={ringARef}>
              <torusGeometry args={[0.28, 0.018, 12, 36]} />
              <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh ref={ringBRef}>
              <torusGeometry args={[0.34, 0.015, 12, 36]} />
              <meshStandardMaterial color={accentColor} metalness={0.65} roughness={0.25} />
            </mesh>
          </group>
        </group>

        {/* Banker's Warm Desk Lamp on Back-Right Corner */}
        <group position={[1.08, 1.2, -0.32]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.06, 16]} />
            <meshStandardMaterial color="#2a2826" metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <coneGeometry args={[0.24, 0.22, 18, 1, true]} />
            <meshStandardMaterial
              color={accentColor}
              emissive="#ff9f5a"
              emissiveIntensity={isDark ? 0.9 : 0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>

      {/* Wall Clock + Floating Curved Balance Shelf Above Desk */}
      <group position={[0.45, 2.55, -2.99]}>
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

      {/* Curved Shelf + Rolling Peach Orb */}
      <group position={[1.35, 2.42, -2.84]}>
        <mesh>
          <boxGeometry args={[1.65, 0.05, 0.28]} />
          <meshStandardMaterial color={woodColor} roughness={0.55} />
        </mesh>
        <mesh ref={sphereShelfRef} position={[0, 0.14, 0]} castShadow>
          <sphereGeometry args={[0.12, 20, 20]} />
          <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.2} />
        </mesh>
      </group>

      {/* === STOP 01: AGRISHIELD AI FIELD DRONE + GREEN CROP PAD ON FLOOR === */}
      <group
        position={[-0.95, 0, 1.85]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => setHoveredObj(1)}
        onPointerOut={() => setHoveredObj(null)}
      >
        {/* Terraced Mini Field Pad on Floor */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.58, 0.62, 0.04, 24]} />
          <meshStandardMaterial color="#2f5233" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.54, 0.6, 32]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.6} />
        </mesh>

        {/* Hovering Quadcopter Drone */}
        <group ref={droneRef} position={[0, 0.68, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.07, 0.18]} />
            <meshStandardMaterial color="#22252e" roughness={0.4} />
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
          {/* Soft translucent cyan scanning beam */}
          <mesh position={[0, -0.32, 0]}>
            <coneGeometry args={[0.38, 0.56, 20, 1, true]} />
            <meshBasicMaterial color="#00e5ff" transparent opacity={0.14} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      {/* === STOP 03: FALL DETECTION POSE TRACKING PEDESTAL ON CIRCULAR MAT === */}
      <group
        position={[1.0, 0, 1.6]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(3);
        }}
        onPointerOver={() => setHoveredObj(3)}
        onPointerOut={() => setHoveredObj(null)}
      >
        {/* Radar Floor Mat */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.92, 36]} />
          <meshStandardMaterial color="#18191e" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.86, 0.91, 36]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} />
        </mesh>

        {/* Sensor Turret Base + Tracking Head */}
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
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
          </mesh>
        </group>
      </group>

      {/* === INTERACTIVE DRIVABLE ROVER BOT === */}
      <group ref={roverGroupRef} position={[-1.85, 0, 0.95]} rotation={[0, 0.65, 0]}>
        {/* Chassis */}
        <mesh position={[0, 0.19, 0]} castShadow>
          <boxGeometry args={[0.48, 0.18, 0.66]} />
          <meshStandardMaterial color="#efe9dd" roughness={0.35} />
        </mesh>
        {/* Top Cargo Basket + Colored Cubes */}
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
        {/* Front Lidar Dome + Glow Eyes */}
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
        {/* 4 Wheels */}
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
      shadows
      dpr={[1, 2]}
      camera={{ position: [8.8, 6.2, 8.8], fov: 31, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      className="h-full w-full"
    >
      <RoomInterior {...props} />
    </Canvas>
  );
};
