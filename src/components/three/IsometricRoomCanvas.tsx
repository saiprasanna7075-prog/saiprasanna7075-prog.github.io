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
  { pos: [3.1, 2.75, 4.9], target: [-0.42, 0.65, 1.25] }, // 1 AgriShield Drone & Terraced Crop Bed
  { pos: [4.25, 2.65, 1.15], target: [2.01, 1.52, -1.67] }, // 2 NeuroML Neural Brain & SHAP Lab
  { pos: [4.2, 2.6, 4.8], target: [1.05, 0.58, 1.65] }, // 3 Fall Detection Pose Pedestal
  { pos: [2.9, 2.65, 1.15], target: [0.51, 1.48, -1.81] }, // 4 Predictive Maint CNC Workstation
  { pos: [1.2, 2.75, 1.45], target: [-1.85, 1.38, -1.55] }, // 5 Hostel Management Campus Model
  { pos: [3.4, 2.55, 1.35], target: [1.29, 1.42, -1.69] }, // 6 AI Answer Auditor Laptop & Prism
  { pos: [2.1, 2.65, 0.85], target: [-0.36, 1.62, -2.85] }, // 7 CareBridge AI Doorway Vitals Display
  { pos: [0.95, 2.45, -0.25], target: [-1.78, 1.12, -2.66] }, // 8 MediConnect QR Health Terminals
  { pos: [2.35, 2.15, 1.95], target: [1.25, 0.96, -1.35] }, // 9 The Drawers
  { pos: [1.45, 2.55, 1.15], target: [-1.76, 1.15, -2.08] }, // 10 Studio Milestones / Trophy
  { pos: [10.0, 7.3, 10.0], target: [0.0, 1.35, 0.0] } // 11 Outro Pullback
];

const STOP_FRAMING_MOBILE: Array<{ pos: [number, number, number]; target: [number, number, number] }> = [
  { pos: [10.8, 8.3, 10.8], target: [0.05, 0.15, 0.05] },
  { pos: [3.6, 3.3, 5.8], target: [-0.42, 0.25, 1.25] },
  { pos: [4.85, 3.25, 1.9], target: [2.01, 1.15, -1.67] },
  { pos: [4.8, 3.2, 5.4], target: [1.05, 0.35, 1.65] },
  { pos: [3.5, 3.25, 1.95], target: [0.51, 1.0, -1.81] },
  { pos: [1.9, 3.3, 2.2], target: [-1.85, 1.0, -1.55] },
  { pos: [4.0, 3.15, 2.15], target: [1.29, 1.0, -1.69] },
  { pos: [2.8, 3.2, 1.7], target: [-0.36, 1.2, -2.85] },
  { pos: [1.7, 3.0, 0.65], target: [-1.78, 0.85, -2.66] },
  { pos: [2.8, 2.7, 2.9], target: [1.25, 0.65, -1.35] },
  { pos: [2.2, 3.15, 1.95], target: [-1.76, 0.85, -2.08] },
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

// Neural Network Brain cluster vertices & synaptic axons for NeuroML Studio (Stop 02)
const BRAIN_NODES: Array<[number, number, number, string]> = [
  [-0.14, 0.08, 0.06, '#e08e5c'],
  [-0.08, 0.17, -0.04, '#8b5cf6'],
  [-0.16, -0.04, -0.07, '#00e5ff'],
  [-0.05, -0.08, 0.12, '#e08e5c'],
  [-0.03, 0.06, -0.14, '#7098c9'],
  [0.14, 0.08, 0.05, '#8b5cf6'],
  [0.08, 0.16, -0.05, '#e08e5c'],
  [0.15, -0.05, -0.06, '#e08e5c'],
  [0.06, -0.07, 0.13, '#00e5ff'],
  [0.03, 0.05, -0.15, '#7098c9']
];
const BRAIN_SYNAPSES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [1, 4], [2, 3], [2, 4],
  [5, 6], [5, 7], [5, 8], [6, 9], [7, 8], [7, 9],
  [1, 6], [0, 5], [3, 8], [4, 9], [2, 7]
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
  ctx.fillStyle = '#0e1118';
  ctx.fillRect(0, 0, 256, 160);

  // Verdict bar header (AI Answer Auditor)
  ['#22c55e', '#e08e5c', '#38bdf8'].forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(16 + idx * 11, 14, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Emerald Verified pill
  ctx.fillStyle = '#153626';
  ctx.fillRect(166, 9, 72, 14);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(172, 14, 60, 4);

  // Audit claim check bars
  const rows = [
    { y: 38, w: 112, c: '#34d399' },
    { y: 54, w: 185, c: '#efe9dd' },
    { y: 68, w: 146, c: '#8c909c' },
    { y: 90, w: 196, c: '#efe9dd' },
    { y: 104, w: 124, c: '#e08e5c' },
    { y: 118, w: 162, c: '#38bdf8' }
  ];
  rows.forEach((r) => {
    ctx.fillStyle = r.c;
    ctx.fillRect(18, r.y, r.w, 5);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCncTelemetryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#10141c';
  ctx.fillRect(0, 0, 256, 160);

  // Grid lines
  ctx.strokeStyle = 'rgba(224, 142, 92, 0.16)';
  ctx.lineWidth = 1;
  for (let y = 24; y < 150; y += 24) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(246, y);
    ctx.stroke();
  }

  // Condition-monitoring spindle vibration trace (Smart Predictive Maint. AI)
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 14; x <= 242; x += 6) {
    const y = 78 + Math.sin(x * 0.12) * 24 + Math.cos(x * 0.31) * 10;
    if (x === 14) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Bottom bar health gauges
  ctx.fillStyle = '#e08e5c';
  ctx.fillRect(16, 128, 96, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(124, 128, 72, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMediConnectTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 176;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0c1622';
  ctx.fillRect(0, 0, 256, 176);

  // Top medical header strip
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(14, 7, 88, 7);

  // Patient ECG line + QR mini card
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, 82);
  ctx.lineTo(54, 82);
  ctx.lineTo(66, 50);
  ctx.lineTo(78, 108);
  ctx.lineTo(90, 72);
  ctx.lineTo(148, 72);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(16, 122, 118, 6);
  ctx.fillRect(16, 136, 92, 6);

  // Mini QR block on right
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(170, 46, 68, 68);
  ctx.fillStyle = '#0f172a';
  [
    [0, 0], [2, 0], [4, 0],
    [0, 2], [4, 2], [1, 1],
    [3, 3], [0, 4], [2, 4], [4, 4]
  ].forEach(([cx, cy]) => {
    ctx.fillRect(176 + cx * 11, 52 + cy * 11, 9, 9);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArchitectureBoardTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isDark ? '#201815' : '#dfd2be';
  ctx.fillRect(0, 0, 320, 192);

  // Subtle architectural grid
  ctx.strokeStyle = isDark ? 'rgba(224,142,92,0.12)' : 'rgba(130,85,52,0.15)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 320; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  for (let y = 24; y < 192; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(320, y);
    ctx.stroke();
  }

  // System blocks (Hostel SRS + CareBridge + MediConnect + Audit flows)
  const nodes = [
    { x: 34, y: 40, w: 68, h: 42, c: '#3b82f6' },
    { x: 126, y: 28, w: 72, h: 44, c: '#e08e5c' },
    { x: 222, y: 46, w: 64, h: 42, c: '#10b981' },
    { x: 80, y: 112, w: 74, h: 44, c: '#8b5cf6' },
    { x: 184, y: 116, w: 74, h: 42, c: '#0ea5e9' }
  ];
  ctx.strokeStyle = isDark ? '#efe9dd' : '#3a2b20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, 60);
  ctx.lineTo(126, 50);
  ctx.lineTo(198, 50);
  ctx.lineTo(222, 67);
  ctx.moveTo(162, 72);
  ctx.lineTo(117, 112);
  ctx.moveTo(154, 134);
  ctx.lineTo(184, 136);
  ctx.stroke();

  nodes.forEach((n) => {
    ctx.fillStyle = isDark ? '#2a2320' : '#f7f1e6';
    ctx.fillRect(n.x, n.y, n.w, n.h);
    ctx.fillStyle = n.c;
    ctx.fillRect(n.x, n.y, n.w, 8);
    ctx.fillStyle = isDark ? 'rgba(239,233,221,0.45)' : 'rgba(42,35,32,0.35)';
    ctx.fillRect(n.x + 8, n.y + 18, n.w - 16, 4);
    ctx.fillRect(n.x + 8, n.y + 28, n.w - 26, 4);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCareBridgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#080e16';
  ctx.fillRect(0, 0, 256, 512);

  // Header status bar
  ctx.fillStyle = '#10b981';
  ctx.fillRect(24, 24, 96, 8);
  ctx.fillStyle = 'rgba(245, 241, 233, 0.45)';
  ctx.fillRect(24, 42, 148, 5);

  // CareBuddy circular aura portrait
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 138, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#122832';
  ctx.beginPath();
  ctx.arc(128, 138, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(128, 128, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(108, 146, 40, 14);

  // Live ECG heartbeat pulse monitor card
  ctx.fillStyle = '#0d1926';
  ctx.fillRect(20, 212, 216, 108);
  ctx.strokeStyle = '#e08e5c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, 268);
  ctx.lineTo(74, 268);
  ctx.lineTo(88, 254);
  ctx.lineTo(102, 294);
  ctx.lineTo(118, 224);
  ctx.lineTo(132, 284);
  ctx.lineTo(148, 268);
  ctx.lineTo(222, 268);
  ctx.stroke();

  // Morning & evening pill check rows
  [346, 392, 438].forEach((py, idx) => {
    ctx.fillStyle = '#0d1926';
    ctx.fillRect(20, py, 216, 34);
    ctx.fillStyle = idx === 0 ? '#10b981' : idx === 1 ? '#38bdf8' : '#e08e5c';
    ctx.beginPath();
    ctx.arc(42, py + 17, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(62, py + 13, 148, 7);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isDark ? '#1e1b20' : '#d8cdbe';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle textile weave stripes
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = isDark ? 'rgba(255, 240, 220, 0.035)' : 'rgba(90, 62, 40, 0.05)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.14)' : 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(x, 0, 2, 256);
  }

  // Warm stitched inner perimeter border
  ctx.strokeStyle = isDark ? '#8e5130' : '#9a4c24';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.strokeStyle = isDark ? 'rgba(239, 233, 221, 0.22)' : 'rgba(40, 32, 24, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 208, 208);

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
      cnc: createCncTelemetryTexture(),
      medi: createMediConnectTexture(),
      arch: createArchitectureBoardTexture(isDark),
      carebridge: createCareBridgeTexture(),
      rug: createRugTexture(isDark)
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
  const poseFigureRef = useRef<THREE.Group | null>(null);
  const cncSpindleRef = useRef<THREE.Group | null>(null);
  const secondHandRef = useRef<THREE.Mesh | null>(null);
  const drawer0Ref = useRef<THREE.Group | null>(null);
  const drawer1Ref = useRef<THREE.Group | null>(null);
  const drawer2Ref = useRef<THREE.Group | null>(null);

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
        neuralRef.current.rotation.y = t * 0.36;
      }
      if (poseFigureRef.current) {
        // Real humanoid companion robot balancing & checking posture toward stereo camera
        poseFigureRef.current.rotation.y = -0.35 + Math.sin(t * 0.65) * 0.22;
        poseFigureRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
      }
      if (cncSpindleRef.current) {
        cncSpindleRef.current.rotation.y += dt * 16;
        cncSpindleRef.current.position.x = Math.sin(t * 1.8) * 0.085;
      }
      if (secondHandRef.current) {
        secondHandRef.current.rotation.z = -t * 0.55;
      }
    }

    const d0Target = openDrawerIdx === 0 ? 0.26 : 0;
    const d1Target = openDrawerIdx === 1 ? 0.26 : 0;
    const d2Target = openDrawerIdx === 2 ? 0.26 : 0;
    if (drawer0Ref.current) drawer0Ref.current.position.z = THREE.MathUtils.lerp(drawer0Ref.current.position.z, d0Target, dt * 8);
    if (drawer1Ref.current) drawer1Ref.current.position.z = THREE.MathUtils.lerp(drawer1Ref.current.position.z, d1Target, dt * 8);
    if (drawer2Ref.current) drawer2Ref.current.position.z = THREE.MathUtils.lerp(drawer2Ref.current.position.z, d2Target, dt * 8);
  });

  const wallLeftColor = isDark ? '#1d1619' : '#e7ddd0';
  const wallBackColor = isDark ? '#241b1d' : '#efe7da';
  const accentColor = isDark ? '#e08e5c' : '#9a4c24';

  return (
    <group>
      {/* Dimmer Moody Studio Lighting with Warm Targeted Pools */}
      <ambientLight intensity={isDark ? 0.14 : 0.72} color={isDark ? '#f2ceb4' : '#fff9f0'} />
      <hemisphereLight
        args={[isDark ? '#ffcfad' : '#ffffff', isDark ? '#0e0b0d' : '#cbbca6', isDark ? 0.18 : 0.56]}
      />
      <directionalLight
        position={[7, 10, 6]}
        intensity={isDark ? 0.42 : 1.05}
        color={isDark ? '#ffcaa0' : '#fff8ed'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
      />
      {/* Warm Focused Desk Lamp Spotlight casting dramatic cone over Desk & Right Floor */}
      <spotLight
        position={[2.3, 2.35, -1.95]}
        angle={0.78}
        penumbra={0.96}
        intensity={isDark ? 9.5 : 4.2}
        distance={9.5}
        decay={1.55}
        color="#ff9f58"
        castShadow
      />
      <pointLight
        position={[2.15, 1.8, -1.85]}
        intensity={isDark ? 2.1 : 0.9}
        distance={5.5}
        decay={1.8}
        color="#ffad6b"
      />
      {/* Gentle Credenza Showcase Accent */}
      <pointLight
        position={[-1.4, 2.05, -1.8]}
        intensity={isDark ? 1.2 : 0.55}
        distance={4.2}
        decay={1.9}
        color="#ffad6b"
      />
      {/* Soft Cool Moonlight spilling lightly from Window */}
      <pointLight
        position={[-2.1, 2.1, 0.4]}
        intensity={isDark ? 0.62 : 1.15}
        distance={4.6}
        color={isDark ? '#6d96de' : '#ffe3b3'}
      />
      {/* Subtle Center Floor Rim Highlight */}
      <pointLight
        position={[0.3, 2.3, 1.5]}
        intensity={isDark ? 0.35 : 0.45}
        distance={6.2}
        decay={2}
        color={isDark ? '#ffb87e' : '#ffffff'}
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
      {/* Woven Studio Area Rug in Center Room */}
      <mesh position={[0.28, 0.004, 0.92]} receiveShadow>
        <boxGeometry args={[2.85, 0.008, 2.35]} />
        <meshStandardMaterial map={textures.rug} roughness={0.94} />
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

        {/* === STOP 08: MEDICONNECT 2.0 CLINICAL TABLET + QR CARD PRINTER + STETHOSCOPE === */}
        <group
          position={[0.58, 0.85, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(8);
          }}
          onPointerOver={() => setHoveredObj(8)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Brushed Anodized Stand Base */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.66, 0.04, 0.44]} />
            <meshStandardMaterial color="#252830" metalness={0.55} roughness={0.32} />
          </mesh>
          {/* Angled Clinical Terminal Tablet */}
          <group position={[-0.1, 0.21, -0.04]} rotation={[-0.24, 0.14, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.3, 0.022]} />
              <meshStandardMaterial color="#d9d5cc" metalness={0.62} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0, 0.014]}>
              <planeGeometry args={[0.38, 0.26]} />
              <meshStandardMaterial
                map={textures.medi}
                emissive="#ffffff"
                emissiveMap={textures.medi}
                emissiveIntensity={activeStop === 8 || hoveredObj === 8 ? 1.25 : 0.68}
              />
            </mesh>
          </group>
          {/* Compact Thermal QR Card Printer + Issuing QR Card */}
          <mesh position={[0.21, 0.11, -0.02]} castShadow>
            <boxGeometry args={[0.18, 0.14, 0.2]} />
            <meshStandardMaterial color="#e8e3d9" roughness={0.36} />
          </mesh>
          <mesh position={[0.21, 0.14, 0.095]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.13, 0.16, 0.012]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.21, 0.145, 0.102]} rotation={[-0.45, 0, 0]}>
            <planeGeometry args={[0.11, 0.11]} />
            <meshStandardMaterial map={textures.qr} />
          </mesh>
          {/* Real Coiled Acoustic Stethoscope resting beside Tablet */}
          <mesh position={[-0.08, 0.05, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.068, 0.01, 10, 22, Math.PI * 1.65]} />
            <meshStandardMaterial color="#1f232b" roughness={0.55} />
          </mesh>
          <mesh position={[0.02, 0.05, 0.16]}>
            <cylinderGeometry args={[0.028, 0.028, 0.02, 16]} />
            <meshStandardMaterial color="#d8dce3" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>

        {/* === STOP 05: HOSTEL MANAGEMENT ARCHITECTURAL SCALE MAQUETTE === */}
        <group
          position={[-0.56, 0.85, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(5);
          }}
          onPointerOver={() => setHoveredObj(5)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Architectural Oak Courtyard Base + Shrubs */}
          <mesh position={[0, 0.022, 0]} castShadow>
            <boxGeometry args={[0.68, 0.044, 0.5]} />
            <meshStandardMaterial color="#344a35" roughness={0.85} />
          </mesh>
          <mesh position={[0.12, 0.048, 0.14]}>
            <boxGeometry args={[0.28, 0.01, 0.14]} />
            <meshStandardMaterial color="#cfc8bc" roughness={0.8} />
          </mesh>
          {[-0.27, 0.28].map((tx, ti) => (
            <group key={ti} position={[tx, 0.045, 0.18]}>
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.01, 0.012, 0.06, 8]} />
                <meshStandardMaterial color="#5c3d24" />
              </mesh>
              <mesh position={[0, 0.085, 0]} castShadow>
                <sphereGeometry args={[0.044, 10, 10]} />
                <meshStandardMaterial color="#427a39" roughness={0.7} />
              </mesh>
            </group>
          ))}
          {/* Main 3-Story Dormitory Building */}
          <mesh position={[-0.08, 0.24, -0.04]} castShadow>
            <boxGeometry args={[0.42, 0.38, 0.32]} />
            <meshStandardMaterial color="#ece5d9" roughness={0.55} />
          </mesh>
          {/* Vertical Wood Louver Stairwell Accent */}
          {[-0.22, -0.18, -0.14].map((lx, li) => (
            <mesh key={li} position={[lx, 0.23, 0.122]}>
              <boxGeometry args={[0.012, 0.34, 0.015]} />
              <meshStandardMaterial map={textures.oak} />
            </mesh>
          ))}
          {/* Side Atrium Wing */}
          <mesh position={[0.18, 0.185, 0.02]} castShadow>
            <boxGeometry args={[0.2, 0.28, 0.26]} />
            <meshStandardMaterial color="#d9d1c5" roughness={0.55} />
          </mesh>
          {/* Front Entrance Canopy */}
          <mesh position={[0.02, 0.14, 0.16]}>
            <boxGeometry args={[0.14, 0.018, 0.08]} />
            <meshStandardMaterial color="#252830" metalness={0.5} />
          </mesh>
          {/* Parapet Roof & Tilted Solar Collector */}
          <mesh position={[-0.08, 0.44, -0.04]}>
            <boxGeometry args={[0.45, 0.028, 0.35]} />
            <meshStandardMaterial color={accentColor} roughness={0.45} />
          </mesh>
          <mesh position={[-0.08, 0.475, -0.05]} rotation={[0.32, 0, 0]}>
            <boxGeometry args={[0.24, 0.014, 0.14]} />
            <meshStandardMaterial color="#1d3b66" metalness={0.65} roughness={0.22} />
          </mesh>
          {/* 3 Floors of Lit Dorm Windows */}
          {[0.14, 0.24, 0.34].map((wy, fi) =>
            [-0.06, 0.06].map((wx, wi) => (
              <mesh key={`${fi}-${wi}`} position={[wx, wy, 0.123]}>
                <planeGeometry args={[0.085, 0.052]} />
                <meshStandardMaterial
                  color="#ffd488"
                  emissive="#ffaa4c"
                  emissiveIntensity={activeStop === 5 || hoveredObj === 5 ? 1.5 : 0.85}
                />
              </mesh>
            ))
          )}
          {[0.14, 0.24].map((wy, fi) => (
            <mesh key={`side-${fi}`} position={[0.18, wy, 0.153]}>
              <planeGeometry args={[0.11, 0.05]} />
              <meshStandardMaterial
                color="#9bd0ff"
                emissive="#3b82f6"
                emissiveIntensity={activeStop === 5 || hoveredObj === 5 ? 1.4 : 0.7}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Wall Framed System Architecture Diagram (Stop 05 / Workspace Schematic) */}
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
          <meshStandardMaterial map={textures.arch} roughness={0.65} />
        </mesh>
      </group>

      {/* === STOP 07: CAREBRIDGE AI WALNUT-FRAMED SMART ELDERCARE HEALTH KIOSK === */}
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
          <meshStandardMaterial
            map={textures.carebridge}
            emissive="#ffffff"
            emissiveMap={textures.carebridge}
            emissiveIntensity={activeStop === 7 || hoveredObj === 7 ? 1.25 : 0.72}
          />
        </mesh>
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

        {/* Dark Leather Desk Mat + Cork Coaster + Real Espresso Ceramic Mug */}
        <mesh position={[0.04, 1.202, 0.14]} receiveShadow>
          <boxGeometry args={[1.18, 0.008, 0.64]} />
          <meshStandardMaterial color="#1b1c22" roughness={0.85} />
        </mesh>
        <group position={[0.5, 1.21, 0.34]}>
          <mesh position={[0, 0.004, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.008, 18]} />
            <meshStandardMaterial color="#8e623d" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.046, 0.11, 20]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.112, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.044, 16]} />
            <meshStandardMaterial color="#2b1910" roughness={0.2} />
          </mesh>
          <mesh position={[0.052, 0.06, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.03, 0.008, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.28} />
          </mesh>
        </group>

        {/* === STOP 04: PREDICTIVE MAINTENANCE AI ENCLOSED 3-AXIS DESKTOP CNC MILL === */}
        <group
          position={[-0.76, 1.2, -0.06]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(4);
          }}
          onPointerOver={() => setHoveredObj(4)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Steel CNC Housing Base & T-Slot Workbed */}
          <mesh position={[0, 0.04, 0.06]} castShadow>
            <boxGeometry args={[0.66, 0.08, 0.56]} />
            <meshStandardMaterial color="#23262e" metalness={0.58} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.084, 0.08]}>
            <boxGeometry args={[0.42, 0.012, 0.34]} />
            <meshStandardMaterial color="#8f96a3" metalness={0.75} roughness={0.28} />
          </mesh>
          {/* Twin Chrome Linear Guide Rails + Gantry Frame */}
          {[-0.25, 0.25].map((gx) => (
            <mesh key={gx} position={[gx, 0.26, 0.04]} castShadow>
              <boxGeometry args={[0.055, 0.36, 0.09]} />
              <meshStandardMaterial color="#dcd7cf" metalness={0.52} roughness={0.28} />
            </mesh>
          ))}
          <mesh position={[0, 0.42, 0.04]} castShadow>
            <boxGeometry args={[0.58, 0.065, 0.11]} />
            <meshStandardMaterial color="#dcd7cf" metalness={0.55} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.36, 0.092]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.48, 10]} />
            <meshStandardMaterial color="#c8cdd6" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Brushed Metal Flange Part under Milling Cutter */}
          <mesh position={[0, 0.115, 0.08]} castShadow>
            <cylinderGeometry args={[0.11, 0.125, 0.05, 22]} />
            <meshStandardMaterial color="#b88446" metalness={0.75} roughness={0.26} />
          </mesh>
          {/* Stepper Motor + Animated Spinning Spindle Endmill */}
          <group ref={cncSpindleRef} position={[0, 0.29, 0.08]}>
            <mesh position={[0, 0.16, 0]}>
              <boxGeometry args={[0.09, 0.08, 0.09]} />
              <meshStandardMaterial color="#1f2026" metalness={0.5} />
            </mesh>
            <mesh castShadow>
              <cylinderGeometry args={[0.042, 0.042, 0.15, 16]} />
              <meshStandardMaterial color="#e08e5c" metalness={0.68} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
              <coneGeometry args={[0.016, 0.08, 12]} />
              <meshStandardMaterial color="#f5d076" metalness={0.92} roughness={0.16} />
            </mesh>
          </group>
          {/* Condition-Monitoring Telemetry Screen (XGBoost / 1D-CNN FFT) */}
          <group position={[0.24, 0.19, -0.2]} rotation={[-0.18, -0.28, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.28, 0.2, 0.025]} />
              <meshStandardMaterial color="#252830" metalness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <planeGeometry args={[0.24, 0.16]} />
              <meshStandardMaterial
                map={textures.cnc}
                emissive="#ffffff"
                emissiveMap={textures.cnc}
                emissiveIntensity={activeStop === 4 || hoveredObj === 4 ? 1.35 : 0.78}
              />
            </mesh>
          </group>
        </group>

        {/* === STOP 06: AI ANSWER AUDITOR LAPTOP & REAL PAPER RUBRIC STACK === */}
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
          <mesh position={[0, 0.037, 0.2]}>
            <planeGeometry args={[0.2, 0.12]} />
            <meshStandardMaterial color="#c9c4bc" metalness={0.45} roughness={0.3} />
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
          {/* Real Hardcover Grading Rubric Stack + Fountain Pen beside Laptop */}
          <group position={[-0.36, 0.015, 0.26]} rotation={[0, 0.22, 0]}>
            <mesh position={[0, 0.01, 0]} castShadow>
              <boxGeometry args={[0.2, 0.02, 0.26]} />
              <meshStandardMaterial color="#2b3d54" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.026, 0]} rotation={[0, -0.08, 0]} castShadow>
              <boxGeometry args={[0.18, 0.014, 0.24]} />
              <meshStandardMaterial color="#f5f1e9" roughness={0.55} />
            </mesh>
            <mesh position={[0.04, 0.042, 0.02]} rotation={[0, 0.45, Math.PI / 2]}>
              <cylinderGeometry args={[0.008, 0.008, 0.19, 10]} />
              <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* === STOP 02: NEUROML STUDIO GLASS BELL-JAR NEURAL HARDWARE ANALYZER === */}
        <group
          position={[0.76, 1.54, 0.08]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStop(2);
          }}
          onPointerOver={() => setHoveredObj(2)}
          onPointerOut={() => setHoveredObj(null)}
        >
          {/* Stepped Walnut & Brass Lab Base */}
          <mesh position={[0, -0.3, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.29, 0.05, 28]} />
            <meshStandardMaterial color="#3b2b20" metalness={0.45} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.265, 0]}>
            <cylinderGeometry args={[0.2, 0.21, 0.026, 26]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Anodized Aluminum GPU Compute Module Base */}
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.22, 0.06, 0.22]} />
            <meshStandardMaterial color="#252830" metalness={0.68} roughness={0.26} />
          </mesh>
          {/* Glass Bell-Jar Enclosure */}
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.19, 0.19, 0.44, 24, 1, true]} />
            <meshPhysicalMaterial
              color="#eef6ff"
              transparent
              opacity={0.18}
              roughness={0.08}
              metalness={0.1}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.19, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial color="#eef6ff" transparent opacity={0.18} roughness={0.08} />
          </mesh>
          <group ref={neuralRef} position={[0, -0.02, 0]}>
            {BRAIN_SYNAPSES.map(([a, b], idx) => (
              <LatticeStrut
                key={idx}
                a={[BRAIN_NODES[a][0] * 0.85, BRAIN_NODES[a][1] * 0.85, BRAIN_NODES[a][2] * 0.85]}
                b={[BRAIN_NODES[b][0] * 0.85, BRAIN_NODES[b][1] * 0.85, BRAIN_NODES[b][2] * 0.85]}
                color="#d8b878"
              />
            ))}
            {BRAIN_NODES.map(([nx, ny, nz, col], idx) => (
              <mesh key={`bn-${idx}`} position={[nx * 0.85, ny * 0.85, nz * 0.85]}>
                <sphereGeometry args={[0.028, 12, 12]} />
                <meshStandardMaterial
                  color={col}
                  emissive={col}
                  emissiveIntensity={activeStop === 2 || hoveredObj === 2 ? 1.25 : 0.65}
                />
              </mesh>
            ))}
            <mesh>
              <sphereGeometry args={[0.048, 16, 16]} />
              <meshStandardMaterial
                color="#f4e6ff"
                emissive="#8b5cf6"
                emissiveIntensity={activeStop === 2 || hoveredObj === 2 ? 1.65 : 0.95}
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
        {/* Real Hardcover Books & Mini Ceramic Succulent on Curved Wall Shelf */}
        {[
          { x: -0.46, w: 0.06, h: 0.24, c: '#b35c33', r: 0.08 },
          { x: -0.38, w: 0.055, h: 0.26, c: '#29486b', r: 0.04 },
          { x: -0.3, w: 0.05, h: 0.22, c: '#e8e2d7', r: 0.02 }
        ].map((bk, bi) => (
          <mesh key={bi} position={[bk.x, 0.07 + bk.h / 2 - 0.04, 0]} rotation={[0, 0, bk.r]} castShadow>
            <boxGeometry args={[bk.w, bk.h, 0.18]} />
            <meshStandardMaterial color={bk.c} roughness={0.65} />
          </mesh>
        ))}
        <group position={[0.38, 0.06, 0]}>
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.05, 0.08, 16]} />
            <meshStandardMaterial color="#c46b3c" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <dodecahedronGeometry args={[0.052]} />
            <meshStandardMaterial color="#4b8342" roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* === REAL ERGONOMIC SWIVEL STUDIO CHAIR BY DESK === */}
      <group position={[1.28, 0, -1.04]} rotation={[0, Math.PI + 0.28, 0]}>
        {/* 5-Arm Star Base with Caster Wheels */}
        {[0, 1, 2, 3, 4].map((ci) => {
          const ang = (ci / 5) * Math.PI * 2;
          return (
            <group key={ci} rotation={[0, ang, 0]}>
              <mesh position={[0.15, 0.045, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.015, 0.015, 0.28, 8]} />
                <meshStandardMaterial color="#252830" metalness={0.65} />
              </mesh>
              <mesh position={[0.28, 0.025, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.025, 10]} />
                <meshStandardMaterial color="#18191f" roughness={0.7} />
              </mesh>
            </group>
          );
        })}
        {/* Pneumatic Gas Lift Cylinder */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.028, 0.032, 0.38, 12]} />
          <meshStandardMaterial color="#252830" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Walnut-Shell & Cognac Leather Seat Cushion */}
        <mesh position={[0, 0.44, 0]} castShadow>
          <boxGeometry args={[0.48, 0.075, 0.46]} />
          <meshStandardMaterial color="#704228" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.485, 0]} castShadow>
          <boxGeometry args={[0.44, 0.04, 0.42]} />
          <meshStandardMaterial color="#b0653a" roughness={0.48} />
        </mesh>
        {/* Spine & Contoured Backrest */}
        <mesh position={[0, 0.64, -0.22]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[0.08, 0.36, 0.035]} />
          <meshStandardMaterial color="#252830" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.8, -0.21]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.34, 0.055]} />
          <meshStandardMaterial color="#b0653a" roughness={0.48} />
        </mesh>
      </group>

      {/* === STOP 01: AGRISHIELD AI RAISED CEDAR MICRO-FARM PLANTER & SENSOR === */}
      <group
        position={[-0.42, 0, 1.25]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => setHoveredObj(1)}
        onPointerOut={() => setHoveredObj(null)}
      >
        {/* Raised Cedarwood Rectangular Planter Frame */}
        <mesh position={[0, 0.045, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.82, 0.09, 0.82]} />
          <meshStandardMaterial map={textures.oak} roughness={0.65} />
        </mesh>
        {/* Rich Dark Soil Bed */}
        <mesh position={[0, 0.092, 0]} receiveShadow>
          <boxGeometry args={[0.72, 0.012, 0.72]} />
          <meshStandardMaterial color="#261c12" roughness={0.95} />
        </mesh>
        {/* Drip Irrigation Pipe & Brass Soil-Moisture Sensor Stake */}
        <mesh position={[0, 0.11, -0.3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.68, 8]} />
          <meshStandardMaterial color="#3c424d" metalness={0.5} />
        </mesh>
        <mesh position={[0.28, 0.2, 0.24]} castShadow>
          <cylinderGeometry args={[0.012, 0.008, 0.22, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} />
        </mesh>
        <mesh position={[0.28, 0.32, 0.24]}>
          <boxGeometry args={[0.06, 0.04, 0.04]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.65} />
        </mesh>
        {/* Leafy Crop Rows */}
        {[-0.18, 0, 0.18].map((rz, ri) =>
          [-0.18, 0, 0.18].map((rx, ci) => (
            <group key={`${ri}-${ci}`} position={[rx, 0.135, rz]}>
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.01, 0.012, 0.05, 6]} />
                <meshStandardMaterial color="#2f5e2c" />
              </mesh>
              <mesh castShadow>
                <sphereGeometry args={[0.052, 10, 10]} />
                <meshStandardMaterial color={(ri + ci) % 2 === 0 ? '#417d39' : '#579c48'} roughness={0.52} />
              </mesh>
            </group>
          ))
        )}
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

      {/* === STOP 03: REAL ARTICULATED HUMANOID ROBOT + YOLOv8 DEPTH CAMERA TRIPOD (FALL DETECTION) === */}
      <group
        position={[1.05, 0, 1.65]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(3);
        }}
        onPointerOver={() => setHoveredObj(3)}
        onPointerOut={() => setHoveredObj(null)}
      >
        {/* Monitoring Calibration Floor Zone Pad */}
        <mesh position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.84, 44]} />
          <meshStandardMaterial color="#14161d" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.79, 0.835, 44]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.68} />
        </mesh>

        {/* Real 3-Legged Aluminum Vision Camera Tripod (YOLOv8 + ByteTrack + MediaPipe) */}
        <group position={[-0.36, 0, 0.36]} rotation={[0, -0.78, 0]}>
          {[
            [0.09, -0.05],
            [-0.09, -0.05],
            [0, 0.09]
          ].map(([tx, tz], ti) => (
            <mesh
              key={ti}
              position={[tx * 0.6, 0.19, tz * 0.6]}
              rotation={[tz * 1.4, 0, -tx * 1.4]}
              castShadow
            >
              <cylinderGeometry args={[0.012, 0.01, 0.4, 8]} />
              <meshStandardMaterial color="#aeb4bf" metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
          <mesh position={[0, 0.38, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.04, 14]} />
            <meshStandardMaterial color="#252830" metalness={0.6} />
          </mesh>
          {/* Dual-Lens Stereo Vision Depth Bar */}
          <group position={[0, 0.43, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.2, 0.065, 0.06]} />
              <meshStandardMaterial color="#1d2028" metalness={0.65} roughness={0.25} />
            </mesh>
            {[-0.055, 0.055].map((lx, li) => (
              <mesh key={li} position={[lx, 0, -0.034]}>
                <cylinderGeometry args={[0.018, 0.018, 0.014, 14]} />
                <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.2} />
              </mesh>
            ))}
            <mesh position={[0, 0.015, -0.033]}>
              <sphereGeometry args={[0.009, 8, 8]} />
              <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
            </mesh>
          </group>
        </group>

        {/* Real Multi-Jointed Humanoid Companion & Safety Robot */}
        <group ref={poseFigureRef} position={[0.1, 0.015, -0.06]} rotation={[0, -0.35, 0]}>
          {/* Grounded Robotic Boots/Feet */}
          {[-0.09, 0.09].map((fx, fi) => (
            <group key={fi} position={[fx, 0, 0]}>
              <mesh position={[0, 0.028, 0.025]} castShadow>
                <boxGeometry args={[0.085, 0.055, 0.16]} />
                <meshStandardMaterial color="#242730" metalness={0.45} roughness={0.35} />
              </mesh>
              {/* Shin Armor */}
              <mesh position={[0, 0.17, 0]} castShadow>
                <cylinderGeometry args={[0.042, 0.035, 0.24, 14]} />
                <meshStandardMaterial color="#ece8df" roughness={0.28} metalness={0.18} />
              </mesh>
              {/* Metallic Knee Joint */}
              <mesh position={[0, 0.3, 0.01]}>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial color="#2d313b" metalness={0.7} roughness={0.25} />
              </mesh>
              {/* Thigh Actuator */}
              <mesh position={[0, 0.42, 0]} castShadow>
                <cylinderGeometry args={[0.048, 0.04, 0.22, 14]} />
                <meshStandardMaterial color="#ded9cf" roughness={0.3} metalness={0.15} />
              </mesh>
            </group>
          ))}

          {/* Mechanical Pelvis Assembly */}
          <mesh position={[0, 0.54, 0]} castShadow>
            <boxGeometry args={[0.24, 0.09, 0.14]} />
            <meshStandardMaterial color="#252830" metalness={0.62} roughness={0.3} />
          </mesh>

          {/* Tapered Robotic Torso Chest Armor */}
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.28, 0.27, 0.17]} />
            <meshStandardMaterial color="#f5f1e9" roughness={0.26} metalness={0.2} />
          </mesh>
          {/* Chest Status & Diagnostic Core */}
          <mesh position={[0, 0.74, 0.088]}>
            <cylinderGeometry args={[0.042, 0.042, 0.016, 18]} />
            <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.15} />
          </mesh>

          {/* Articulated Shoulders, Arms, Elbows & Servo Hands */}
          {[-0.18, 0.18].map((sx, si) => (
            <group key={si} position={[sx, 0.81, 0]}>
              <mesh>
                <sphereGeometry args={[0.048, 12, 12]} />
                <meshStandardMaterial color="#2d313b" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh position={[si === 0 ? -0.02 : 0.02, -0.11, 0.02]} rotation={[0.18, 0, si === 0 ? 0.14 : -0.14]} castShadow>
                <cylinderGeometry args={[0.036, 0.03, 0.18, 12]} />
                <meshStandardMaterial color="#ece8df" roughness={0.28} />
              </mesh>
              <mesh position={[si === 0 ? -0.035 : 0.035, -0.2, 0.04]}>
                <sphereGeometry args={[0.033, 10, 10]} />
                <meshStandardMaterial color={accentColor} metalness={0.5} />
              </mesh>
              <mesh position={[si === 0 ? -0.035 : 0.035, -0.3, 0.09]} rotation={[-0.45, 0, 0]} castShadow>
                <cylinderGeometry args={[0.028, 0.024, 0.17, 12]} />
                <meshStandardMaterial color="#dcd7cf" roughness={0.3} />
              </mesh>
              <mesh position={[si === 0 ? -0.035 : 0.035, -0.39, 0.13]}>
                <boxGeometry args={[0.042, 0.055, 0.042]} />
                <meshStandardMaterial color="#252830" metalness={0.5} />
              </mesh>
            </group>
          ))}

          {/* Neck Column & Futurist Optical Visor Head */}
          <mesh position={[0, 0.88, 0]}>
            <cylinderGeometry args={[0.035, 0.042, 0.07, 12]} />
            <meshStandardMaterial color="#252830" metalness={0.7} />
          </mesh>
          <group position={[0, 0.98, 0.01]}>
            <mesh castShadow>
              <boxGeometry args={[0.17, 0.14, 0.16]} />
              <meshStandardMaterial color="#f5f1e9" roughness={0.24} metalness={0.2} />
            </mesh>
            {/* Dark Tinted Curved-Feel Optical Visor */}
            <mesh position={[0, 0.005, 0.076]}>
              <boxGeometry args={[0.145, 0.075, 0.018]} />
              <meshStandardMaterial color="#0b0e14" metalness={0.85} roughness={0.12} />
            </mesh>
            {/* Glowing Stereo Optical Eyes */}
            {[-0.036, 0.036].map((ex, ei) => (
              <mesh key={ei} position={[ex, 0.005, 0.087]}>
                <sphereGeometry args={[0.014, 10, 10]} />
                <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.6} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* === REAL AUTONOMOUS LAB COMPANION ROVER BOT === */}
      <group ref={roverGroupRef} position={[-1.95, 0, 1.85]} rotation={[0, 0.72, 0]}>
        {/* Lower Graphite Bumper Skirt */}
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.5, 0.06, 0.68]} />
          <meshStandardMaterial color="#252830" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Tapered Matte Ceramic White Body Shell */}
        <mesh position={[0, 0.21, 0]} castShadow>
          <boxGeometry args={[0.46, 0.13, 0.62]} />
          <meshStandardMaterial color="#f1ede4" roughness={0.28} metalness={0.15} />
        </mesh>
        {/* Front Stereo Camera & LED Headlight Bar */}
        <mesh position={[0, 0.21, 0.315]}>
          <boxGeometry args={[0.32, 0.055, 0.02]} />
          <meshStandardMaterial color="#16181f" metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[-0.1, 0.21, 0.328]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0.1, 0.21, 0.328]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.5} />
        </mesh>
        {/* Top Aluminum Compute Battery Module */}
        <mesh position={[0, 0.305, -0.1]} castShadow>
          <boxGeometry args={[0.3, 0.07, 0.26]} />
          <meshStandardMaterial color="#343844" metalness={0.62} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.342, -0.1]}>
          <boxGeometry args={[0.16, 0.012, 0.03]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.2} />
        </mesh>
        {/* Spinning Gold-Collared Top LiDAR Sensor Puck */}
        <mesh ref={roverLidarRef} position={[0, 0.31, 0.16]}>
          <cylinderGeometry args={[0.075, 0.085, 0.08, 18]} />
          <meshStandardMaterial color="#1f222a" metalness={0.75} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.352, 0.16]}>
          <cylinderGeometry args={[0.052, 0.052, 0.01, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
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
                <meshStandardMaterial color="#1b1c22" roughness={0.78} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.13, 0.064, 0.024]} />
                <meshStandardMaterial color="#d4cfc4" metalness={0.62} roughness={0.28} />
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
        toneMappingExposure: 0.9
      }}
      className="h-full w-full"
    >
      <RoomInterior {...props} />
    </Canvas>
  );
};
