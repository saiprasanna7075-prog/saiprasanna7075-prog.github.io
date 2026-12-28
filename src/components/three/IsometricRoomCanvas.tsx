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
  { pos: [9.4, 6.55, 9.4], target: [-1.72, 1.28, 0.18] }, // 0 Hero: room cleanly balanced on right
  { pos: [3.1, 2.75, 4.9], target: [-0.42, 0.65, 1.25] }, // 1 AgriShield Drone & Crop Pad
  { pos: [4.8, 2.9, 2.4], target: [1.85, 1.65, -0.5] },   // 2 NeuroML Crystal Lattice
  { pos: [4.5, 2.75, 5.1], target: [1.05, 0.68, 1.65] },  // 3 Fall Detection Radar Rig
  { pos: [3.2, 2.8, 1.4], target: [0.45, 1.48, -1.75] },  // 4 Predictive Maint Arm/CNC
  { pos: [1.4, 2.9, 1.7], target: [-2.15, 1.68, -1.4] },  // 5 Hostel Spectrum & Pinboard
  { pos: [3.6, 2.7, 1.6], target: [1.28, 1.48, -1.25] },  // 6 AI Answer Auditor Laptop
  { pos: [2.4, 2.9, 1.2], target: [-0.36, 1.75, -2.55] }, // 7 CareBridge Doorway Display
  { pos: [1.5, 2.7, 1.1], target: [-1.55, 1.42, -2.25] }, // 8 MediConnect QR Parcels
  { pos: [2.1, 2.1, 2.1], target: [1.1, 0.96, -1.05] },   // 9 The Drawers
  { pos: [1.9, 2.8, 1.8], target: [-1.75, 1.55, -2.15] }, // 10 Studio Milestones / Trophy
  { pos: [10.0, 7.3, 10.0], target: [0.0, 1.35, 0.0] }    // 11 Outro Pullback
];

const STOP_FRAMING_MOBILE: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [10.8, 8.3, 10.8], target: [0.05, 0.15, 0.05] },
  { pos: [3.6, 3.3, 5.8], target: [-0.42, 0.25, 1.25] },
  { pos: [5.4, 3.5, 3.1], target: [1.85, 1.15, -0.5] },
  { pos: [5.1, 3.3, 5.8], target: [1.05, 0.3, 1.65] },
  { pos: [3.8, 3.4, 2.2], target: [0.45, 1.0, -1.75] },
  { pos: [2.1, 3.4, 2.4], target: [-2.15, 1.2, -1.4] },
  { pos: [4.2, 3.3, 2.4], target: [1.28, 1.0, -1.25] },
  { pos: [3.1, 3.4, 2.0], target: [-0.36, 1.25, -2.55] },
  { pos: [2.3, 3.2, 1.9], target: [-1.55, 0.95, -2.25] },
  { pos: [2.8, 2.7, 2.9], target: [1.1, 0.65, -1.05] },
  { pos: [2.6, 3.3, 2.6], target: [-1.75, 1.1, -2.15] },
  { pos: [10.8, 8.2, 10.8], target: [0.0, 0.4, 0.0] }
];

const ROVER_WAYPOINTS: Array<[number, number]> = [
  [-1.95, 1.85], // Front-left studio by plant
  [-1.15, -0.75], // Credenza & doorway portal
  [1.55, -0.45], // In front of oak workbench desk
  [2.05, 2.25], // Front-right corner beside radar mat
  [-0.25, 2.5] // Front-center studio floor
];

const WINDOW_STARS: Array<[number, number, number]> = [
  [-0.44, 0.44, 0.014],
  [-0.12, 0.5, 0.011],
  [0.18, 0.46, 0.013],
  [0.44, 0.32, 0.011],
  [-0.46, 0.08, 0.01],
  [-0.08, -0.18, 0.012],
  [0.36, -0.12, 0.013],
  [-0.36, -0.44, 0.012],
  [0.14, -0.46, 0.014],
  [0.48, -0.36, 0.01],
  [0.02, 0.16, 0.01],
  [-0.24, -0.02, 0.01]
];

const PINBOARD_NODES: Array<[number, number, string]> = [
  [-0.46, 0.19, '#e08e5c'],
  [-0.18, -0.14, '#7098c9'],
  [0.12, 0.18, '#e08e5c'],
  [0.42, 0.06, '#e6b87d'],
  [0.24, -0.18, '#7098c9']
];

// Clean 3x3x3-inspired BCC crystal lattice coordinates + 12 outer cube edge pairs + inner diagonals
const CRYSTAL_VERTICES: Array<[number, number, number]> = [
  [-0.17, -0.17, -0.17], [0.17, -0.17, -0.17],
  [-0.17, 0.17, -0.17], [0.17, 0.17, -0.17],
  [-0.17, -0.17, 0.17], [0.17, -0.17, 0.17],
  [-0.17, 0.17, 0.17], [0.17, 0.17, 0.17]
];
const CRYSTAL_MIDS: Array<[number, number, number]> = [
  [0, -0.17, 0], [0, 0.17, 0],
  [-0.17, 0, 0], [0.17, 0, 0],
  [0, 0, -0.17], [0, 0, 0.17]
];
const CRYSTAL_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3],
  [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]
];

// --- Procedural Studio Texture Generators ---
function createWoodFloorTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isDark ? '#4a311e' : '#dfb98c';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const pw = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = (i % 3 === 0 ? 8 : i % 3 === 1 ? -7 : 2);
    const r = Math.min(255, Math.max(0, (isDark ? 76 : 223) + shade));
    const g = Math.min(255, Math.max(0, (isDark ? 51 : 185) + Math.round(shade * 0.7)));
    const b = Math.min(255, Math.max(0, (isDark ? 32 : 140) + Math.round(shade * 0.45)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(i * pw, 0, pw - 2, 512);

    // Fine vertical wood grain streaks
    for (let s = 0; s < 18; s++) {
      const gx = i * pw + ((s * 17) % (pw - 4));
      ctx.fillStyle = isDark ? 'rgba(22, 13, 8, 0.14)' : 'rgba(135, 92, 52, 0.1)';
      ctx.fillRect(gx, 0, 1.5, 512);
    }

    // Plank seam
    ctx.fillStyle = isDark ? 'rgba(16, 10, 6, 0.68)' : 'rgba(138, 96, 56, 0.45)';
    ctx.fillRect((i + 1) * pw - 2, 0, 2, 512);

    // Staggered horizontal joint
    const jointY = ((i * 173 + 90) % 420) + 45;
    ctx.fillRect(i * pw, jointY, pw, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFurnitureOakTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isDark ? '#9e683a' : '#d5a16a';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle =
      y % 9 === 0
        ? isDark
          ? 'rgba(56,31,12,0.16)'
          : 'rgba(148,96,48,0.14)'
        : isDark
          ? 'rgba(226,158,96,0.06)'
          : 'rgba(255,236,208,0.1)';
    ctx.fillRect(0, y, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createQrTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#191b20';
  const grid = [
    [1,1,1,0,1,0,1,1,1],
    [1,0,1,0,1,0,1,0,1],
    [1,1,1,0,0,1,1,1,1],
    [0,0,0,1,1,0,0,0,0],
    [1,0,1,1,0,1,1,0,1],
    [0,1,0,0,1,0,0,1,0],
    [1,1,1,0,1,0,1,1,1],
    [1,0,1,0,0,1,1,0,1],
    [1,1,1,0,1,1,0,1,1]
  ];
  const cell = 11;
  const pad = 14;
  grid.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v) ctx.fillRect(pad + c * cell, pad + r * cell, cell - 1, cell - 1);
    })
  );
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f6f1e6';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2d22';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const r1 = i % 3 === 0 ? 92 : 102;
    const r2 = 114;
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    ctx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLaptopUiTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#12141b';
  ctx.fillRect(0, 0, 256, 160);

  // Subtle top bar dots
  ['#e08e5c', '#e6b87d', '#78b06d'].forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(16 + idx * 11, 14, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Verification lines matching clean terminal feel
  const rows = [
    { y: 38, w: 96, c: '#e08e5c' },
    { y: 54, w: 175, c: '#efe9dd' },
    { y: 68, w: 142, c: '#8c909c' },
    { y: 92, w: 190, c: '#efe9dd' },
    { y: 106, w: 118, c: '#e08e5c' },
    { y: 120, w: 158, c: '#8c909c' }
  ];
  rows.forEach((r) => {
    ctx.fillStyle = r.c;
    ctx.fillRect(18, r.y, r.w, 5);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpectrumTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 160);
  grad.addColorStop(0, '#0e1420');
  grad.addColorStop(1, '#1a1514');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 160);

  // Glowing golden/cyan analyzer spectrum peaks
  for (let i = 0; i < 24; i++) {
    const h = 20 + Math.abs(Math.sin(i * 0.55) * 75) + (i % 4) * 8;
    ctx.fillStyle = i % 3 === 0 ? '#74b9e8' : '#e08e5c';
    ctx.fillRect(14 + i * 9.5, 138 - h, 6, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper for cylindrical strut between two points
const LatticeStrut: React.FC<{ a: [number, number, number]; b: [number, number, number]; color: string }> = ({
  a,
  b,
  color
}) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const dir = vb.clone().sub(va);
    const l = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize()
    );
    return { pos: mid, quat: q, len: l };
  }, [a, b]);

  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[0.0085, 0.0085, len, 8]} />
      <meshStandardMaterial color={color} metalness={0.78} roughness={0.28} />
    </mesh>
  );
};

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

  const lookAtVec = useRef(new THREE.Vector3(-1.72, 1.28, 0.18));
  const targetPos = useRef(new THREE.Vector3(9.4, 6.55, 9.4));
  const targetLook = useRef(new THREE.Vector3(-1.72, 1.28, 0.18));

  // Procedural CanvasTextures
  const textures = useMemo(() => {
    return {
      floor: createWoodFloorTexture(isDark),
      oak: createFurnitureOakTexture(isDark),
      qr: createQrTexture(),
      clock: createClockTexture(),
      laptop: createLaptopUiTexture(),
      spectrum: createSpectrumTexture()
    };
  }, [isDark]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  // Smooth Catenary Curved Shelf Geometry (Extruded spline — zero jagged segments)
  const curvedShelfGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const hw = 0.82;
    const thickness = 0.046;
    const dip = 0.11;
    shape.moveTo(-hw, 0);
    shape.quadraticCurveTo(0, -dip, hw, 0);
    shape.lineTo(hw, -thickness);
    shape.quadraticCurveTo(0, -dip - thickness, -hw, -thickness);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => () => curvedShelfGeo.dispose(), [curvedShelfGeo]);

  // Interactive prop refs
  const droneRef = useRef<THREE.Group | null>(null);
  const droneGroundRef = useRef<THREE.Group | null>(null);
  const droneBeamMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const rotorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const droneState = useRef({
    x: -0.42,
    y: 1.28,
    z: 1.25,
    yaw: 0.45,
    pitch: 0,
    roll: 0,
    scanPulse: 0,
    lastScanTrigger: 0
  });

  const neuralRef = useRef<THREE.Group | null>(null);
  const sensorRef = useRef<THREE.Group | null>(null);
  const sweepRef = useRef<THREE.Mesh | null>(null);
  const cobotArmRef = useRef<THREE.Group | null>(null);
  const secondHandRef = useRef<THREE.Mesh | null>(null);
  const sphereShelfRef = useRef<THREE.Mesh | null>(null);
  const drawer0Ref = useRef<THREE.Group | null>(null);
  const drawer1Ref = useRef<THREE.Group | null>(null);
  const drawer2Ref = useRef<THREE.Group | null>(null);
  const hologramRef = useRef<THREE.Group | null>(null);

  const roverGroupRef = useRef<THREE.Group | null>(null);
  const roverLidarRef = useRef<THREE.Mesh | null>(null);
  const roverWheelRefs = useRef<Array<THREE.Group | null>>([]);
  const roverState = useRef({
    x: -1.95,
    z: 1.85,
    yaw: 0.72,
    hopVy: 0,
    hopY: 0,
    lastHopTrigger: 0,
    waypointIdx: 1,
    pauseTimer: 0.4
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

  // Fine dotted digital twin head-and-shoulders lattice inside doorway mirror
  const hologramDots = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    // Head oval ring + shoulder shoulders arc (clean vertical hologram feel)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pts.push([Math.cos(a) * 0.11, 0.36 + Math.sin(a) * 0.15, 0.055]);
    }
    for (let row = 0; row < 7; row++) {
      const y = 0.14 - row * 0.085;
      const hw = 0.16 + Math.sin((row / 6) * Math.PI) * 0.11;
      for (let col = -3; col <= 3; col++) {
        pts.push([(col / 3) * hw, y, 0.055]);
      }
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const isMobile = size.width < 768;

    // 1. Update Rover Driving Physics (Manual Control OR Autonomous Place-to-Place Patrol)
    if (roverGroupRef.current) {
      const prevX = roverState.current.x;
      const prevZ = roverState.current.z;
      let signedMove = 0;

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
        signedMove = Math.hypot(roverState.current.x - prevX, roverState.current.z - prevZ) * (forward < 0 ? -1 : 1);

        const wantHop = k[' '] || ext.hopTrigger !== roverState.current.lastHopTrigger;
        if (wantHop && roverState.current.hopY <= 0.001) {
          roverState.current.hopVy = 4.2;
          roverState.current.lastHopTrigger = ext.hopTrigger;
        }
      } else if (!reducedMotion) {
        if (roverState.current.pauseTimer > 0) {
          roverState.current.pauseTimer = Math.max(0, roverState.current.pauseTimer - dt);
        } else {
          const [wx, wz] = ROVER_WAYPOINTS[roverState.current.waypointIdx];
          const dx = wx - roverState.current.x;
          const dz = wz - roverState.current.z;
          const dist = Math.hypot(dx, dz);

          if (dist < 0.08) {
            roverState.current.pauseTimer = 1.1;
            roverState.current.waypointIdx =
              (roverState.current.waypointIdx + 1) % ROVER_WAYPOINTS.length;
          } else {
            const desiredYaw = Math.atan2(dx, dz);
            const diff = Math.atan2(
              Math.sin(desiredYaw - roverState.current.yaw),
              Math.cos(desiredYaw - roverState.current.yaw)
            );
            roverState.current.yaw += diff * Math.min(1, dt * 4.2);

            // Turn toward the next spot first, then roll smoothly across the floor
            const alignFactor = Math.max(0.18, Math.cos(Math.min(Math.abs(diff), Math.PI / 2)));
            const cruiseSpeed = 0.88 * alignFactor;
            const step = Math.min(dist, cruiseSpeed * dt);
            roverState.current.x += (dx / dist) * step;
            roverState.current.z += (dz / dist) * step;
            signedMove = step;
          }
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

      if (Math.abs(signedMove) > 0.0001) {
        const wheelSpin = signedMove / 0.09;
        roverWheelRefs.current.forEach((wheel) => {
          if (wheel) wheel.rotation.y -= wheelSpin;
        });
      }
      if (roverLidarRef.current && !reducedMotion) {
        roverLidarRef.current.rotation.y += dt * (Math.abs(signedMove) > 0.0001 ? 5.2 : 2.2);
      }
    }

    // 1b. Update Flying Drone Physics (Controllable OR Autonomous Patrol)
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

        droneState.current.pitch = THREE.MathUtils.lerp(droneState.current.pitch, forward * 0.22, dt * 8);
        droneState.current.roll = THREE.MathUtils.lerp(droneState.current.roll, -turn * 0.26, dt * 8);

        if (k['f'] || ext.scanTrigger !== droneState.current.lastScanTrigger) {
          droneState.current.scanPulse = 1.0;
          droneState.current.lastScanTrigger = ext.scanTrigger;
        }
      } else if (!reducedMotion) {
        const tx = activeStop === 1 ? -0.42 : -0.2 + Math.sin(t * 0.5) * 1.1;
        const tz = activeStop === 1 ? 1.25 : 0.98 + Math.sin(t * 1.0) * 0.54;
        const ty = activeStop === 1 ? 0.68 + Math.sin(t * 2.2) * 0.05 : 1.32 + Math.sin(t * 1.65) * 0.12;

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
        droneState.current.pitch = THREE.MathUtils.lerp(droneState.current.pitch, activeStop === 1 ? 0 : 0.08, dt * 4);
        droneState.current.roll = THREE.MathUtils.lerp(
          droneState.current.roll,
          activeStop === 1 ? 0 : Math.sin(t * 0.5) * 0.08,
          dt * 4
        );
      }

      if (droneState.current.scanPulse > 0) {
        droneState.current.scanPulse = Math.max(0, droneState.current.scanPulse - dt * 0.85);
      }

      droneRef.current.position.set(droneState.current.x, droneState.current.y, droneState.current.z);
      droneRef.current.rotation.set(droneState.current.pitch, droneState.current.yaw, droneState.current.roll);

      if (droneGroundRef.current) {
        droneGroundRef.current.position.set(droneState.current.x, 0.022, droneState.current.z);
        const pulseScale = 1 + droneState.current.scanPulse * 0.45;
        droneGroundRef.current.scale.set(pulseScale, 1, pulseScale);
      }
      if (droneBeamMatRef.current) {
        droneBeamMatRef.current.opacity = 0.14 + droneState.current.scanPulse * 0.34;
      }
    }

    // 2. Camera Choreography
    if (activeControl === 'rover') {
      targetPos.current.set(roverState.current.x + 5.2, 4.6, roverState.current.z + 5.2);
      targetLook.current.set(roverState.current.x, 0.5, roverState.current.z);
    } else if (activeControl === 'drone') {
      targetPos.current.set(
        droneState.current.x + 4.4,
        Math.max(2.7, droneState.current.y + 2.35),
        droneState.current.z + 4.4
      );
      targetLook.current.set(droneState.current.x, droneState.current.y, droneState.current.z);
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

    // 3. Ambient Studio Motion
    if (!reducedMotion) {
      const rotorSpeed = activeControl === 'drone' ? 28 : 20;
      rotorRefs.current.forEach((r) => {
        if (r) r.rotation.y += dt * rotorSpeed;
      });
      if (neuralRef.current) {
        neuralRef.current.rotation.y = t * 0.32;
      }
      if (sensorRef.current) {
        sensorRef.current.rotation.y = -t * 0.65;
      }
      if (sweepRef.current) {
        sweepRef.current.rotation.z = t * 0.65;
      }
      if (cobotArmRef.current) {
        cobotArmRef.current.rotation.z = Math.sin(t * 1.1) * 0.08;
      }
      if (secondHandRef.current) {
        secondHandRef.current.rotation.z = -t * 0.55;
      }
      if (sphereShelfRef.current) {
        const u = Math.sin(t * 0.55) * 0.72;
        sphereShelfRef.current.position.set(u * 0.55, 2.48 - (1 - u * u) * 0.09, 0);
      }
      if (hologramRef.current) {
        hologramRef.current.rotation.y = Math.sin(t * 0.7) * 0.14;
      }
    }

    const d0Target = openDrawerIdx === 0 ? 0.26 : 0;
    const d1Target = openDrawerIdx === 1 ? 0.26 : 0;
    const d2Target = openDrawerIdx === 2 ? 0.26 : 0;
    if (drawer0Ref.current) drawer0Ref.current.position.z = THREE.MathUtils.lerp(drawer0Ref.current.position.z, d0Target, dt * 8);
    if (drawer1Ref.current) drawer1Ref.current.position.z = THREE.MathUtils.lerp(drawer1Ref.current.position.z, d1Target, dt * 8);
    if (drawer2Ref.current) drawer2Ref.current.position.z = THREE.MathUtils.lerp(drawer2Ref.current.position.z, d2Target, dt * 8);
  });

  const wallLeftColor = isDark ? '#271e23' : '#e7ddd0';
  const wallBackColor = isDark ? '#322526' : '#efe7da';
  const accentColor = isDark ? '#e08e5c' : '#9a4c24';

  return (
    <group>
      {/* Rich Warm Studio Lighting Matching Blender Look-Dev */}
      <ambientLight intensity={isDark ? 0.44 : 1.08} color={isDark ? '#ffe4cc' : '#fff9f0'} />
      <hemisphereLight
        args={[isDark ? '#ffdbb8' : '#ffffff', isDark ? '#181416' : '#cbbca6', isDark ? 0.52 : 0.88]}
      />
      <directionalLight
        position={[7, 10, 6]}
        intensity={isDark ? 1.05 : 1.55}
        color={isDark ? '#ffd2aa' : '#fff8ed'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
      />
      {/* Warm Focused Desk Lamp Spotlight casting smooth light cone across Desk, Shelf & Floor */}
      <spotLight
        position={[2.3, 2.35, -1.95]}
        angle={0.95}
        penumbra={1}
        intensity={isDark ? 16 : 6}
        distance={11}
        decay={1.4}
        color="#ffaa68"
        castShadow
      />
      <pointLight
        position={[2.15, 1.85, -1.85]}
        intensity={isDark ? 3.8 : 1.2}
        distance={6.5}
        decay={1.6}
        color="#ffb273"
      />
      {/* Soft Cool Moonlight spilling through Window */}
      <pointLight
        position={[-2.1, 2.1, 0.4]}
        intensity={isDark ? 1.45 : 1.6}
        distance={5.5}
        color={isDark ? '#7da6e8' : '#ffe3b3'}
      />
      {/* Gentle Center Floor Fill for Warm Oak Plank Highlights */}
      <pointLight
        position={[0.3, 2.5, 1.5]}
        intensity={isDark ? 1.45 : 0.6}
        distance={7.5}
        decay={1.8}
        color={isDark ? '#ffc38c' : '#ffffff'}
      />

      {/* === ROOM SHELL WITH WOOD GRAIN FLOOR & FRAMED WALLS === */}
      <mesh position={[0, -0.07, 0]} receiveShadow>
        <boxGeometry args={[6.44, 0.14, 6.44]} />
        <meshStandardMaterial map={textures.floor} roughness={0.42} metalness={0.05} />
      </mesh>
      {/* Clean outer oak floor rim */}
      <mesh position={[0, -0.09, 0]}>
        <boxGeometry args={[6.48, 0.08, 6.48]} />
        <meshStandardMaterial color={isDark ? '#6e4a2b' : '#cfa06b'} roughness={0.55} />
      </mesh>

      {/* Back Wall (-Z) & Left Wall (-X) */}
      <mesh position={[0, 1.98, -3.12]} receiveShadow>
        <boxGeometry args={[6.44, 4.08, 0.16]} />
        <meshStandardMaterial color={wallBackColor} roughness={0.86} />
      </mesh>
      <mesh position={[-3.12, 1.98, 0]} receiveShadow>
        <boxGeometry args={[0.16, 4.08, 6.44]} />
        <meshStandardMaterial color={wallLeftColor} roughness={0.86} />
      </mesh>
      {/* Crisp Cream Architectural Baseboards */}
      <mesh position={[0, 0.11, -3.025]}>
        <boxGeometry args={[6.28, 0.22, 0.035]} />
        <meshStandardMaterial color={isDark ? '#a89f94' : '#f7f1e6'} roughness={0.65} />
      </mesh>
      <mesh position={[-3.025, 0.11, 0]}>
        <boxGeometry args={[0.035, 0.22, 6.28]} />
        <meshStandardMaterial color={isDark ? '#a89f94' : '#f7f1e6'} roughness={0.65} />
      </mesh>

      {/* === WINDOW WITH MOON + STAR FIELD ON LEFT WALL === */}
      <group position={[-3.02, 2.05, 0.42]}>
        <mesh>
          <boxGeometry args={[0.08, 1.52, 1.52]} />
          <meshStandardMaterial color={isDark ? '#cfc7bc' : '#f7f0e4'} roughness={0.48} />
        </mesh>
        <mesh position={[0.032, 0, 0]}>
          <boxGeometry args={[0.04, 1.36, 1.36]} />
          <meshStandardMaterial
            color={isDark ? '#0e1b3a' : '#f8e6cb'}
            emissive={isDark ? '#0a1632' : '#ffcf8f'}
            emissiveIntensity={isDark ? 0.78 : 0.42}
          />
        </mesh>
        <mesh position={[0.056, 0, 0]}>
          <boxGeometry args={[0.03, 1.38, 0.048]} />
          <meshStandardMaterial color={isDark ? '#ded6cc' : '#ffffff'} />
        </mesh>
        <mesh position={[0.056, 0, 0]}>
          <boxGeometry args={[0.03, 0.048, 1.38]} />
          <meshStandardMaterial color={isDark ? '#ded6cc' : '#ffffff'} />
        </mesh>
        {/* Crisp Full/Crescent Moon & Star Dots */}
        <mesh position={[0.054, 0.26, -0.24]}>
          <sphereGeometry args={[0.145, 20, 20]} />
          <meshStandardMaterial
            color={isDark ? '#fff5dc' : '#ffae63'}
            emissive={isDark ? '#ffeec2' : '#ff9944'}
            emissiveIntensity={1.3}
          />
        </mesh>
        {isDark &&
          WINDOW_STARS.map(([sz, sy, sr], idx) => (
            <mesh key={idx} position={[0.054, sy, sz]}>
              <sphereGeometry args={[sr, 8, 8]} />
              <meshBasicMaterial color="#efe9dd" />
            </mesh>
          ))}
        <mesh position={[0.12, -0.79, 0]}>
          <boxGeometry args={[0.24, 0.06, 1.66]} />
          <meshStandardMaterial color={isDark ? '#d8cfc4' : '#f5eee2'} roughness={0.5} />
        </mesh>
      </group>

      {/* === SCULPTED ORGANIC MONSTERA POTTED PLANT === */}
      <group position={[-2.62, 0, 1.04]}>
        <mesh position={[0, 0.19, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.16, 0.38, 22]} />
          <meshStandardMaterial color="#b35c33" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.235, 0.225, 0.05, 22]} />
          <meshStandardMaterial color="#c0663b" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 18]} />
          <meshStandardMaterial color="#2c1d13" />
        </mesh>
        {[
          { stem: [0, 0.56, 0], sRot: [0, 0, 0], leaf: [0, 0.78, 0.04], lRot: [0.35, 0, 0], s: [0.9, 1.2, 0.18] },
          { stem: [-0.08, 0.54, 0.06], sRot: [0.25, 0.4, 0.32], leaf: [-0.18, 0.68, 0.15], lRot: [0.6, 0.7, 0.35], s: [0.85, 1.15, 0.16] },
          { stem: [0.09, 0.55, -0.05], sRot: [-0.2, -0.4, -0.34], leaf: [0.2, 0.71, -0.13], lRot: [0.5, -0.9, -0.25], s: [0.88, 1.2, 0.16] },
          { stem: [0.07, 0.5, 0.09], sRot: [0.32, -0.6, -0.28], leaf: [0.16, 0.6, 0.2], lRot: [0.75, -0.5, 0.2], s: [0.82, 1.1, 0.15] },
          { stem: [-0.09, 0.51, -0.07], sRot: [-0.28, 0.6, 0.3], leaf: [-0.19, 0.62, -0.17], lRot: [-0.6, 0.8, -0.3], s: [0.82, 1.1, 0.15] },
          { stem: [0.01, 0.6, -0.04], sRot: [-0.15, 0.1, -0.1], leaf: [0.04, 0.86, -0.1], lRot: [0.4, -0.2, 0.1], s: [0.78, 1.05, 0.15] }
        ].map((lf, i) => (
          <group key={i}>
            <mesh position={lf.stem as [number, number, number]} rotation={lf.sRot as [number, number, number]}>
              <cylinderGeometry args={[0.01, 0.013, 0.36, 8]} />
              <meshStandardMaterial color="#3c6b35" roughness={0.6} />
            </mesh>
            <mesh
              position={lf.leaf as [number, number, number]}
              rotation={lf.lRot as [number, number, number]}
              scale={lf.s as [number, number, number]}
              castShadow
            >
              <sphereGeometry args={[0.14, 14, 12]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#467d3d' : '#569148'} roughness={0.44} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === LEFT CREDENZA CABINET + SPECTRUM CRT + TROPHY + QR PARCELS === */}
      <group position={[-1.78, 0, -2.1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.78, 0.64]} />
          <meshStandardMaterial map={textures.oak} roughness={0.46} />
        </mesh>
        {[-0.33, 0.33].map((sx) => (
          <mesh key={sx} position={[sx, 0.46, 0.322]}>
            <boxGeometry args={[0.014, 0.7, 0.008]} />
            <meshStandardMaterial color="#3d2817" />
          </mesh>
        ))}
        {[-0.66, 0, 0.66].map((px) => (
          <mesh key={px} position={[px, 0.52, 0.33]}>
            <boxGeometry args={[0.018, 0.16, 0.02]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
        {[
          [-0.86, 0.06, 0.24],
          [0.86, 0.06, 0.24],
          [-0.86, 0.06, -0.24],
          [0.86, 0.06, -0.24]
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.032, 0.02, 0.14, 12]} />
            <meshStandardMaterial map={textures.oak} />
          </mesh>
        ))}

        {/* === STOP 10: GOLDEN CHALICE TROPHY === */}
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
            <meshStandardMaterial color="#3a281d" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.03, 0.06, 0.14, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.135, 0.06, 0.2, 20]} />
            <meshStandardMaterial color="#f0c850" metalness={0.92} roughness={0.15} />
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
          <mesh position={[0.08, 0.24, 0]} castShadow>
            <boxGeometry args={[0.46, 0.48, 0.44]} />
            <meshStandardMaterial color={isDark ? '#8e623d' : '#b7895c'} roughness={0.75} />
          </mesh>
          <mesh position={[0.08, 0.483, 0]}>
            <boxGeometry args={[0.465, 0.005, 0.1]} />
            <meshStandardMaterial color="#d9b78e" />
          </mesh>
          <mesh position={[0.08, 0.24, 0.223]}>
            <planeGeometry args={[0.25, 0.25]} />
            <meshStandardMaterial map={textures.qr} />
          </mesh>
          <mesh position={[-0.22, 0.13, 0.06]} castShadow>
            <boxGeometry args={[0.22, 0.26, 0.24]} />
            <meshStandardMaterial color={isDark ? '#a0724a' : '#c6986a'} roughness={0.76} />
          </mesh>
        </group>

        {/* === STOP 05: HOSTEL & SPECTRUM ANALYZER DISPLAY === */}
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
            <boxGeometry args={[0.6, 0.46, 0.38]} />
            <meshStandardMaterial color="#cfc9bf" metalness={0.38} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.25, 0.194]}>
            <planeGeometry args={[0.48, 0.34]} />
            <meshStandardMaterial
              map={textures.spectrum}
              emissive="#ffffff"
              emissiveMap={textures.spectrum}
              emissiveIntensity={activeStop === 5 || hoveredObj === 5 ? 1.3 : 0.72}
            />
          </mesh>
        </group>
      </group>

      {/* Wall Cork Pinboard with Connected Note Struts */}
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
        <mesh castShadow>
          <boxGeometry args={[1.6, 0.96, 0.05]} />
          <meshStandardMaterial map={textures.oak} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.42, 0.8]} />
          <meshStandardMaterial color={isDark ? '#543d28' : '#c69e74'} roughness={0.9} />
        </mesh>
        {PINBOARD_NODES.map(([px, py, c], i) => (
          <mesh key={i} position={[px, py, 0.045]}>
            <planeGeometry args={[0.15, 0.19]} />
            <meshStandardMaterial color={c} roughness={0.5} />
          </mesh>
        ))}
        {PINBOARD_NODES.slice(0, -1).map(([px, py], i) => {
          const [nx, ny] = PINBOARD_NODES[i + 1];
          const mx = (px + nx) / 2;
          const my = (py + ny) / 2;
          const len = Math.hypot(nx - px, ny - py);
          const ang = Math.atan2(ny - py, nx - px);
          return (
            <mesh key={i} position={[mx, my, 0.05]} rotation={[0, 0, ang]}>
              <planeGeometry args={[len, 0.012]} />
              <meshBasicMaterial color="#efe9dd" opacity={0.82} transparent />
            </mesh>
          );
        })}
      </group>

      {/* === STOP 07: CAREBRIDGE VERTICAL HOLOGRAPHIC DOORWAY PORTAL === */}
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
          <meshStandardMaterial map={textures.oak} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[0.66, 2.15]} />
          <meshStandardMaterial color="#0b0d12" roughness={0.18} />
        </mesh>
        <group ref={hologramRef}>
          {hologramDots.map(([dx, dy, dz], idx) => (
            <mesh key={idx} position={[dx, dy, dz]}>
              <sphereGeometry args={[0.015, 8, 8]} />
              <meshBasicMaterial color={accentColor} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === BACK-RIGHT STUDIO WORKBENCH DESK === */}
      <group position={[1.25, 0, -1.75]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.58, 0.1, 1.06]} />
          <meshStandardMaterial map={textures.oak} roughness={0.4} metalness={0.05} />
        </mesh>
        {[
          [-1.18, 0.55, 0.42],
          [1.18, 0.55, 0.42],
          [-1.18, 0.55, -0.42],
          [1.18, 0.55, -0.42]
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.036, 0.032, 1.1, 14]} />
            <meshStandardMaterial color={isDark ? '#d5cfc7' : '#ded8cf'} metalness={0.4} roughness={0.35} />
          </mesh>
        ))}

        {/* 3 Full-Width Labeled Sliding Drawers */}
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
              <meshStandardMaterial map={textures.oak} roughness={0.5} />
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
              <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* 3 Porcelain Organizer Bins with Pebbles */}
        {[
          { x: -0.96, c: '#e08e5c' },
          { x: -0.68, c: '#6b94c9' },
          { x: -0.4, c: '#78b06d' }
        ].map((tray, idx) => (
          <group key={idx} position={[tray.x, 1.22, 0.24]}>
            <mesh castShadow>
              <boxGeometry args={[0.22, 0.05, 0.24]} />
              <meshStandardMaterial color="#e8e2d8" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.028, 0.02]}>
              <dodecahedronGeometry args={[0.045]} />
              <meshStandardMaterial color={tray.c} roughness={0.4} />
            </mesh>
          </group>
        ))}

        {/* === STOP 04: SCULPTED ARTICULATED ROBOT / CNC ARM ON LEFT OF DESK === */}
        <group
          position={[-0.78, 1.2, -0.14]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(4);
          }}
          onPointerOver={() => setHoveredObj(4)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.19, 0.08, 22]} />
            <meshStandardMaterial color="#e8e2d8" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.08, 0.2, 18]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.3} />
          </mesh>
          <group ref={cobotArmRef} position={[0, 0.26, 0]}>
            <mesh>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshStandardMaterial color={accentColor} roughness={0.35} />
            </mesh>
            <mesh position={[0.1, 0.14, 0.04]} rotation={[0.15, 0, -0.58]} castShadow>
              <cylinderGeometry args={[0.048, 0.058, 0.3, 16]} />
              <meshStandardMaterial color="#f5f1e9" roughness={0.3} />
            </mesh>
            <mesh position={[0.21, 0.24, 0.07]}>
              <sphereGeometry args={[0.06, 14, 14]} />
              <meshStandardMaterial color={accentColor} roughness={0.35} />
            </mesh>
            <mesh position={[0.26, 0.08, 0.08]} rotation={[0, 0, -0.22]} castShadow>
              <cylinderGeometry args={[0.036, 0.044, 0.24, 14]} />
              <meshStandardMaterial color="#252830" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0.29, -0.05, 0.08]}>
              <coneGeometry args={[0.032, 0.06, 12]} />
              <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* === STOP 06: BRUSHED ALUMINUM AUDITOR LAPTOP IN CENTER === */}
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
            <boxGeometry args={[0.62, 0.03, 0.44]} />
            <meshStandardMaterial color="#dcd7cf" metalness={0.62} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.037, 0.02]}>
            <planeGeometry args={[0.48, 0.2]} />
            <meshStandardMaterial color="#23262e" />
          </mesh>
          <group position={[0, 0.22, -0.14]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.62, 0.41, 0.022]} />
              <meshStandardMaterial color="#dcd7cf" metalness={0.62} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0, 0.013]}>
              <planeGeometry args={[0.57, 0.36]} />
              <meshStandardMaterial
                map={textures.laptop}
                emissive="#ffffff"
                emissiveMap={textures.laptop}
                emissiveIntensity={activeStop === 6 || hoveredObj === 6 ? 1.35 : 0.75}
              />
            </mesh>
          </group>
        </group>

        {/* === STOP 02: MUSEUM-GRADE 3D BCC CRYSTAL LATTICE (Zero Wireframe Triangles) === */}
        <group
          position={[0.76, 1.56, 0.08]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(2);
          }}
          onPointerOver={() => setHoveredObj(2)}
          onPointerOut={() => setHoveredObj(null)}
        >
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.25, 0.28, 0.048, 28]} />
            <meshStandardMaterial color="#3b2b20" metalness={0.45} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.285, 0]}>
            <cylinderGeometry args={[0.18, 0.2, 0.026, 26]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
          <group ref={neuralRef}>
            {CRYSTAL_EDGES.map(([a, b], idx) => (
              <LatticeStrut
                key={idx}
                a={CRYSTAL_VERTICES[a]}
                b={CRYSTAL_VERTICES[b]}
                color="#d8b878"
              />
            ))}
            {CRYSTAL_VERTICES.map((v, idx) => (
              <React.Fragment key={`v-${idx}`}>
                <LatticeStrut a={v} b={[0, 0, 0]} color="#c99e63" />
                <mesh position={v} castShadow>
                  <sphereGeometry args={[0.046, 16, 16]} />
                  <meshStandardMaterial
                    color={accentColor}
                    emissive={accentColor}
                    emissiveIntensity={activeStop === 2 || hoveredObj === 2 ? 0.95 : 0.35}
                    roughness={0.22}
                    metalness={0.55}
                  />
                </mesh>
              </React.Fragment>
            ))}
            {CRYSTAL_MIDS.map((m, idx) => (
              <mesh key={`m-${idx}`} position={m}>
                <sphereGeometry args={[0.032, 12, 12]} />
                <meshStandardMaterial color="#f0d5a8" metalness={0.65} roughness={0.25} />
              </mesh>
            ))}
            <mesh>
              <sphereGeometry args={[0.068, 18, 18]} />
              <meshStandardMaterial
                color="#fff2dc"
                emissive={accentColor}
                emissiveIntensity={activeStop === 2 || hoveredObj === 2 ? 1.8 : 1.05}
                roughness={0.18}
              />
            </mesh>
          </group>
        </group>

        {/* Warm Conical Brass & Copper Banker's Lamp */}
        <group position={[1.08, 1.2, -0.32]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.055, 22]} />
            <meshStandardMaterial color="#2a2826" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <coneGeometry args={[0.24, 0.22, 26, 1, true]} />
            <meshStandardMaterial
              color={accentColor}
              emissive="#ff9f5a"
              emissiveIntensity={isDark ? 1.2 : 0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.062, 14, 14]} />
            <meshBasicMaterial color="#fff3dc" />
          </mesh>
        </group>
      </group>

      {/* Minimalist Dial Wall Clock */}
      <group position={[0.45, 2.66, -2.99]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.05, 28]} />
          <meshStandardMaterial color="#d4af37" metalness={0.78} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <circleGeometry args={[0.225, 28]} />
          <meshStandardMaterial map={textures.clock} />
        </mesh>
        <mesh position={[0.035, 0.035, 0.035]} rotation={[0, 0, -0.65]}>
          <boxGeometry args={[0.018, 0.11, 0.01]} />
          <meshStandardMaterial color="#191b20" />
        </mesh>
        <mesh ref={secondHandRef} position={[0, 0, 0.04]}>
          <boxGeometry args={[0.011, 0.16, 0.01]} />
          <meshStandardMaterial color={accentColor} />
        </mesh>
      </group>

      {/* Smooth Continuous Curved Floating Shelf + Hanging Drop + Orb */}
      <group position={[1.42, 2.48, -2.84]}>
        <mesh geometry={curvedShelfGeo} castShadow receiveShadow>
          <meshStandardMaterial map={textures.oak} roughness={0.45} />
        </mesh>
        {/* Tiny Brass Brackets */}
        {[-0.68, 0.68].map((bx) => (
          <mesh key={bx} position={[bx, -0.05, -0.1]}>
            <boxGeometry args={[0.04, 0.08, 0.08]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} />
          </mesh>
        ))}
        {/* Hanging Light Bead */}
        <mesh position={[0, -0.31, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.34, 8]} />
          <meshStandardMaterial color="#4a4038" />
        </mesh>
        <mesh position={[0, -0.48, 0]}>
          <sphereGeometry args={[0.046, 14, 14]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.95} />
        </mesh>
        <mesh ref={sphereShelfRef} position={[0, 2.44 - 2.48, 0]} castShadow>
          <sphereGeometry args={[0.115, 22, 22]} />
          <meshStandardMaterial color={accentColor} roughness={0.28} metalness={0.25} />
        </mesh>
      </group>

      {/* === STOP 01: FLUSH CROP PAD + FLYING QUADCOPTER DRONE === */}
      <group
        position={[-0.42, 0, 1.25]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => setHoveredObj(1)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh position={[0, 0.008, 0]} receiveShadow>
          <cylinderGeometry args={[0.33, 0.35, 0.016, 28]} />
          <meshStandardMaterial color="#2c4d30" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.335, 32]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} />
        </mesh>
      </group>

      <group ref={droneGroundRef} position={[-0.42, 0.022, 1.25]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.28, 28]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.45} />
        </mesh>
      </group>

      <group
        ref={droneRef}
        position={[-0.42, 1.28, 1.25]}
        scale={[0.85, 0.85, 0.85]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => setHoveredObj(1)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.07, 0.18]} />
          <meshStandardMaterial color="#22252e" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.01, 0.1]}>
          <sphereGeometry args={[0.026, 10, 10]} />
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
              <boxGeometry args={[0.24, 0.01, 0.024]} />
              <meshStandardMaterial color={accentColor} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <torusGeometry args={[0.13, 0.008, 8, 20]} />
              <meshStandardMaterial color="#707885" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.36, 0]}>
          <coneGeometry args={[0.34, 0.64, 22, 1, true]} />
          <meshBasicMaterial
            ref={droneBeamMatRef}
            color="#00e5ff"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* === STOP 03: FALL DETECTION RADAR SWEEP MAT & SCULPTED TURRET === */}
      <group
        position={[1.05, 0, 1.65]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(3);
        }}
        onPointerOver={() => setHoveredObj(3)}
        onPointerOut={() => setHoveredObj(null)}
      >
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.92, 44]} />
          <meshStandardMaterial color="#121318" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.88, 0.915, 44]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.78} />
        </mesh>
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.58, 36]} />
          <meshBasicMaterial color="#4b4d56" />
        </mesh>
        {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang, idx) => (
          <mesh key={idx} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, ang]}>
            <planeGeometry args={[1.76, 0.01]} />
            <meshBasicMaterial color="#4b4d56" opacity={0.62} transparent />
          </mesh>
        ))}
        <mesh ref={sweepRef} position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.87, 26, 0, Math.PI / 5]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>

        <mesh position={[0, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.22, 22]} />
          <meshStandardMaterial color="#e8e3d9" roughness={0.32} />
        </mesh>
        <group ref={sensorRef} position={[0, 0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.24, 0.24]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.06, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.12, 18]} />
            <meshStandardMaterial color="#252830" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.06, 0.21]}>
            <sphereGeometry args={[0.044, 14, 14]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.25} />
          </mesh>
        </group>
      </group>

      {/* === INTERACTIVE DRIVABLE ROVER BOT === */}
      <group ref={roverGroupRef} position={[-1.95, 0, 1.85]} rotation={[0, 0.72, 0]}>
        <mesh position={[0, 0.19, 0]} castShadow>
          <boxGeometry args={[0.48, 0.17, 0.66]} />
          <meshStandardMaterial color="#efe9dd" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.31, -0.08]} castShadow>
          <boxGeometry args={[0.38, 0.095, 0.36]} />
          <meshStandardMaterial map={textures.oak} roughness={0.65} />
        </mesh>
        <mesh position={[-0.08, 0.39, -0.08]}>
          <dodecahedronGeometry args={[0.072]} />
          <meshStandardMaterial color="#d48653" />
        </mesh>
        <mesh position={[0.08, 0.39, -0.1]}>
          <dodecahedronGeometry args={[0.072]} />
          <meshStandardMaterial color="#4e80a8" />
        </mesh>
        <mesh ref={roverLidarRef} position={[0, 0.31, 0.18]}>
          <cylinderGeometry args={[0.08, 0.09, 0.09, 18]} />
          <meshStandardMaterial color="#252830" metalness={0.65} />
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
          <group key={idx} position={wp as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
            <group
              ref={(el) => {
                roverWheelRefs.current[idx] = el;
              }}
            >
              <mesh castShadow>
                <cylinderGeometry args={[0.09, 0.09, 0.06, 18]} />
                <meshStandardMaterial color="#1f2026" roughness={0.78} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.13, 0.064, 0.024]} />
                <meshStandardMaterial color="#cfc8bc" metalness={0.6} roughness={0.3} />
              </mesh>
            </group>
          </group>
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
      camera={{ position: [9.4, 6.55, 9.4], fov: 30, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12
      }}
      className="h-full w-full"
    >
      <RoomInterior {...props} />
    </Canvas>
  );
};
