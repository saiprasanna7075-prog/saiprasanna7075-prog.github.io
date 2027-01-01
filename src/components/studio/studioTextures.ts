import * as THREE from 'three';
import { StudioEnvironment } from '../../types/portfolio';
import { STUDIO_ENV_CONFIG } from '../../config/studio.config';

export interface StudioTexturePack {
  walnutFloorColor: THREE.CanvasTexture;
  walnutFloorRough: THREE.CanvasTexture;
  walnutWood: THREE.CanvasTexture;
  carpet: THREE.CanvasTexture;
  mountainView: THREE.CanvasTexture;
  dronePad: THREE.CanvasTexture;
  neuromlScreen: THREE.CanvasTexture;
  macbookAudit: THREE.CanvasTexture;
  posePoster: THREE.CanvasTexture;
  cncPanel: THREE.CanvasTexture;
  hostelPlaque: THREE.CanvasTexture;
  phoneScreen: THREE.CanvasTexture;
  spotShellColor: THREE.CanvasTexture;
  spotShellRough: THREE.CanvasTexture;
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  srgb = true,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWalnutFloorMaps(
  size: number,
  anisotropy: number,
  isDark: boolean
): { color: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  cctx.fillStyle = isDark ? '#462818' : '#cfa06d';
  cctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#686868';
  rctx.fillRect(0, 0, size, size);

  const planks = 10;
  const pw = size / planks;
  for (let i = 0; i < planks; i++) {
    const shade = i % 3 === 0 ? 10 : i % 3 === 1 ? -8 : 3;
    const baseR = isDark ? 72 : 210;
    const baseG = isDark ? 42 : 162;
    const baseB = isDark ? 26 : 112;
    cctx.fillStyle = `rgb(${baseR + shade}, ${baseG + Math.round(shade * 0.65)}, ${baseB + Math.round(shade * 0.4)})`;
    cctx.fillRect(i * pw, 0, pw - 2, size);

    const roughTone = 86 + (i % 4) * 14;
    rctx.fillStyle = `rgb(${roughTone},${roughTone},${roughTone})`;
    rctx.fillRect(i * pw, 0, pw - 2, size);

    for (let s = 0; s < 32; s++) {
      const gx = i * pw + ((s * 29 + i * 11) % Math.max(4, pw - 4));
      cctx.fillStyle = isDark ? 'rgba(20, 10, 5, 0.16)' : 'rgba(120, 74, 34, 0.11)';
      cctx.fillRect(gx, 0, Math.max(1, size / 512), size);
    }

    // Dark plank seam + rough crevice
    cctx.fillStyle = isDark ? 'rgba(14, 7, 4, 0.78)' : 'rgba(116, 76, 40, 0.45)';
    cctx.fillRect((i + 1) * pw - 2, 0, 2, size);
    rctx.fillStyle = '#e5e5e5';
    rctx.fillRect((i + 1) * pw - 2, 0, 2, size);

    const jointY = (((i * 217 + 110) % 800) / 1000) * size;
    cctx.fillRect(i * pw, jointY, pw, 2);
    rctx.fillRect(i * pw, jointY, pw, 2);
  }

  return {
    color: finalizeTex(colorCanvas, anisotropy, true, true),
    roughness: finalizeTex(roughCanvas, anisotropy, false, true)
  };
}

export function createWalnutWoodTexture(anisotropy: number, isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isDark ? '#75472f' : '#b87f4f';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle =
      y % 12 === 0
        ? isDark
          ? 'rgba(32, 16, 9, 0.24)'
          : 'rgba(122, 74, 38, 0.16)'
        : isDark
          ? 'rgba(218, 150, 98, 0.08)'
          : 'rgba(255, 234, 204, 0.11)';
    ctx.fillRect(0, y, 512, 1.5);
  }
  return finalizeTex(canvas, anisotropy, true, false);
}

export function createStudioCarpetTexture(anisotropy: number, isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isDark ? '#5c5550' : '#aba197';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 4) {
    for (let x = 0; x < 512; x += 6) {
      const n = ((x * 13 + y * 29) % 19) - 9;
      ctx.fillStyle = n > 0 ? 'rgba(255,250,242,0.06)' : 'rgba(18,14,12,0.12)';
      ctx.fillRect(x, y, 4, 2);
    }
  }
  ctx.strokeStyle = isDark ? '#3a3430' : '#857b72';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 492);
  return finalizeTex(canvas, anisotropy, true, false);
}

export function createCoimbatoreMountainsTexture(
  envMode: StudioEnvironment,
  anisotropy: number
): THREE.CanvasTexture {
  const cfg = STUDIO_ENV_CONFIG[envMode];
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, cfg.skyTop);
  grad.addColorStop(0.55, cfg.skyMid);
  grad.addColorStop(1, cfg.skyHorizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft mountain clouds
  if (cfg.cloudOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = cfg.cloudOpacity * 0.45;
    ctx.fillStyle = cfg.cloudColor;
    [
      [190, 130, 140, 28],
      [480, 100, 185, 34],
      [810, 145, 150, 26],
      [650, 175, 130, 22]
    ].forEach(([cx, cy, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Stars in night/sunset upper sky
  if (envMode === 'night' || envMode === 'sunset') {
    ctx.fillStyle = '#f8eed8';
    for (let i = 0; i < 48; i++) {
      const sx = (i * 173 + 41) % 1024;
      const sy = (i * 67 + 19) % 185;
      const alpha = envMode === 'night' ? 0.75 : 0.35;
      ctx.globalAlpha = alpha;
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2.2 : 1.3, i % 3 === 0 ? 2.2 : 1.3);
    }
    ctx.globalAlpha = 1;
  }

  // Three depth-layered Western Ghats / Coimbatore mountain ridge silhouettes
  const drawRidge = (baseY: number, amp: number, freq: number, phase: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, 512);
    for (let x = 0; x <= 1024; x += 16) {
      const y =
        baseY +
        Math.sin(x * freq + phase) * amp +
        Math.cos(x * freq * 2.1 + phase * 0.7) * (amp * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1024, 512);
    ctx.closePath();
    ctx.fill();
  };

  drawRidge(268, 48, 0.0052, 0.6, cfg.mountainFar);
  drawRidge(334, 42, 0.0068, 2.2, cfg.mountainMid);

  // Misty foothill horizon haze
  const mistGrad = ctx.createLinearGradient(0, 320, 0, 445);
  mistGrad.addColorStop(0, 'rgba(255,210,180,0)');
  mistGrad.addColorStop(1, envMode === 'morning' ? 'rgba(255,250,240,0.34)' : 'rgba(130,145,195,0.22)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 320, 1024, 130);

  drawRidge(405, 36, 0.0075, 4.1, cfg.mountainNear);

  // Distant Coimbatore valley town lights bokeh
  if (cfg.cityGlow > 0.15) {
    ctx.save();
    for (let i = 0; i < 62; i++) {
      const lx = (i * 97 + 25) % 1000;
      const ly = 422 + ((i * 53) % 72);
      ctx.fillStyle = i % 5 === 0 ? '#ffd59e' : '#ffaa55';
      ctx.globalAlpha = cfg.cityGlow * (0.35 + (i % 4) * 0.16);
      ctx.beginPath();
      ctx.arc(lx, ly, i % 4 === 0 ? 2.8 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return finalizeTex(canvas, anisotropy, true, false);
}

export function createDronePadTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#191a1f';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle corner rivets & border frame
  ctx.strokeStyle = '#31343d';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 976, 976);

  // Outer dashed telemetry circle + orange inner landing ring
  ctx.strokeStyle = '#f47738';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(512, 512, 345, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([28, 22]);
  ctx.strokeStyle = 'rgba(248, 238, 216, 0.75)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(512, 512, 412, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Bold H landing mark
  ctx.fillStyle = '#f8eed8';
  ctx.fillRect(392, 352, 44, 320);
  ctx.fillRect(588, 352, 44, 320);
  ctx.fillRect(392, 490, 240, 44);

  return finalizeTex(canvas, anisotropy, true, false);
}

export function createNeuroMLMonitorTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1118';
  ctx.fillRect(0, 0, 1024, 600);

  // Top Header Bar
  ctx.fillStyle = '#161b26';
  ctx.fillRect(0, 0, 1024, 58);
  ctx.fillStyle = '#f8eed8';
  ctx.font = '600 28px Inter, Arial, sans-serif';
  ctx.fillText('ML Training  ·  NeuroML Studio', 36, 39);
  ctx.fillStyle = '#8b5cf6';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('6,497 Wine Samples · RF vs KNN · SHAP', 605, 37);

  // Left Metric Cards
  [
    { y: 84, label: 'RANDOM FOREST', val: '12 Features', c: '#22c55e' },
    { y: 204, label: 'KNN NEIGHBORS', val: '3 Tiers', c: '#8b5cf6' },
    { y: 324, label: 'SHAP EXPLAINER', val: 'Alcohol · pH', c: '#f47738' }
  ].forEach((m) => {
    ctx.fillStyle = '#151924';
    ctx.fillRect(32, m.y, 240, 100);
    ctx.fillStyle = m.c;
    ctx.fillRect(32, m.y, 6, 100);
    ctx.fillStyle = '#9ca3af';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(m.label, 52, m.y + 34);
    ctx.fillStyle = '#f8eed8';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(m.val, 52, m.y + 72);
  });

  // Main Plot Grid
  ctx.fillStyle = '#121620';
  ctx.fillRect(304, 84, 686, 464);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.5;
  for (let gx = 340; gx < 980; gx += 75) {
    ctx.beginPath();
    ctx.moveTo(gx, 96);
    ctx.lineTo(gx, 528);
    ctx.stroke();
  }
  for (let gy = 110; gy < 528; gy += 68) {
    ctx.beginPath();
    ctx.moveTo(316, gy);
    ctx.lineTo(976, gy);
    ctx.stroke();
  }

  // Smooth Luminous ML Training Curves (Emerald, Cyan, Violet, Amber)
  const drawCurve = (color: string, offset: number, k: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 330 + u * 630;
      const y = 500 - (1 - Math.exp(-u * k)) * (260 + offset) - Math.sin(u * 9) * 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  drawCurve('#22c55e', 88, 3.6);
  drawCurve('#00e5ff', 48, 3.1);
  drawCurve('#8b5cf6', 12, 2.7);
  drawCurve('#f47738', -24, 2.4);

  return finalizeTex(canvas, anisotropy, true, false);
}

export function createMacBookAuditorTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d1017';
  ctx.fillRect(0, 0, 1024, 640);

  // macOS top menu bar + traffic lights
  ctx.fillStyle = '#151923';
  ctx.fillRect(0, 0, 1024, 52);
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(32 + i * 24, 26, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#f8eed8';
  ctx.font = '700 24px Inter, sans-serif';
  ctx.fillText('Audit', 126, 34);
  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText('AI Answer Auditor · Gemini 2.5 + Python -I', 198, 33);

  // Sidebar + Stage Pipeline Checklist
  ctx.fillStyle = '#12161f';
  ctx.fillRect(0, 52, 260, 588);
  ['01 Claim Extraction', '02 DuckDuckGo Grounding', '03 Python -I Sandbox', '04 Verdict Synthesis'].forEach(
    (item, idx) => {
      ctx.fillStyle = idx === 3 ? '#1f2937' : 'transparent';
      ctx.fillRect(16, 86 + idx * 62, 228, 46);
      ctx.fillStyle = idx === 3 ? '#00e5ff' : '#9ca3af';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText(item, 28, 114 + idx * 62);
    }
  );

  // Main Verdict Panel
  ctx.fillStyle = '#161b26';
  ctx.fillRect(292, 86, 692, 180);
  ctx.fillStyle = '#143326';
  ctx.fillRect(320, 112, 178, 38);
  ctx.fillStyle = '#34d399';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('VERDICT: VERIFIED', 334, 137);

  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(320, 176, 560, 12);
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(320, 206, 440, 10);
  ctx.fillRect(320, 228, 360, 10);

  // Code / Math AST verification block
  ctx.fillStyle = '#11151d';
  ctx.fillRect(292, 294, 692, 290);
  [
    { w: 280, c: '#38bdf8' },
    { w: 460, c: '#f8eed8' },
    { w: 390, c: '#f47738' },
    { w: 510, c: '#22c55e' },
    { w: 310, c: '#9ca3af' }
  ].forEach((bar, bi) => {
    ctx.fillStyle = bar.c;
    ctx.fillRect(328, 340 + bi * 42, bar.w, 12);
  });

  return finalizeTex(canvas, anisotropy, true, false);
}

export function createPoseTrackingPosterTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1015';
  ctx.fillRect(0, 0, 768, 512);
  ctx.fillStyle = '#f8eed8';
  ctx.font = '600 32px Inter, sans-serif';
  ctx.fillText('Pose Tracking', 36, 58);
  ctx.fillStyle = '#00e5ff';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('YOLOv8 · ByteTrack · MediaPipe Pose', 36, 88);

  // Three Side-by-Side Skeletal Sequence Frames
  [
    { x: 138, tilt: 0, label: 'NORMAL', col: '#22c55e' },
    { x: 384, tilt: 0.36, label: 'STUMBLE', col: '#f59e0b' },
    { x: 630, tilt: 1.05, label: 'FALL ALERT', col: '#ff445a' }
  ].forEach((pose) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(pose.x - 105, 118, 210, 340);

    ctx.save();
    ctx.translate(pose.x, 330);
    ctx.rotate(pose.tilt);

    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 5;
    // Spine & Legs
    ctx.beginPath();
    ctx.moveTo(0, -100);
    ctx.lineTo(0, -10);
    ctx.lineTo(-26, 75);
    ctx.moveTo(0, -10);
    ctx.lineTo(26, 75);
    // Arms
    ctx.moveTo(-42, -55);
    ctx.lineTo(0, -82);
    ctx.lineTo(42, -55);
    ctx.stroke();

    // Keypoint joints
    ctx.fillStyle = '#f47738';
    [
      [0, -118],
      [0, -82],
      [-42, -55],
      [42, -55],
      [0, -10],
      [-26, 75],
      [26, 75]
    ].forEach(([jx, jy]) => {
      ctx.beginPath();
      ctx.arc(jx, jy, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.fillStyle = pose.col;
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pose.label, pose.x, 440);
    ctx.textAlign = 'left';
  });

  return finalizeTex(canvas, anisotropy, true, false);
}

export function createCncScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f141d';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#f47738';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('CNC Mill · SIM TELEMETRY', 24, 42);
  ctx.fillStyle = '#22c55e';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('XGBoost 98.95% Acc · 1D CNN Nominal', 24, 74);

  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let x = 24; x <= 488; x += 10) {
    const y = 175 + Math.sin(x * 0.08) * 38 + Math.cos(x * 0.22) * 14;
    if (x === 24) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(24, 256, 310, 18);
  ctx.fillStyle = '#f47738';
  ctx.fillRect(350, 256, 128, 18);
  return finalizeTex(canvas, anisotropy, true, false);
}

export function createHostelPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#151314';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#b98b55';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#f8eed8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 46px Inter, Georgia, serif';
  ctx.fillText('Hostel Campus', 256, 64);
  return finalizeTex(canvas, anisotropy, true, false);
}

export function createMediConnectPhoneTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#09111c';
  ctx.fillRect(0, 0, 320, 640);

  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, 320, 96);
  ctx.fillStyle = '#f8eed8';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText('MediConnect 2.0', 24, 48);
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('ID: MC-2026-DEMO', 24, 78);

  // Synthetic ECG waveform
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, 180);
  ctx.lineTo(75, 180);
  ctx.lineTo(92, 130);
  ctx.lineTo(114, 225);
  ctx.lineTo(136, 165);
  ctx.lineTo(296, 165);
  ctx.stroke();

  // QR block
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(70, 260, 180, 180);
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if ((r + c * 2) % 2 === 0 || (r < 2 && c < 2) || (r > 4 && c > 4)) {
        ctx.fillRect(84 + c * 22, 274 + r * 22, 18, 18);
      }
    }
  }
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText('4,416+ Hospitals', 62, 505);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('Zero-Trust Verified', 52, 540);
  return finalizeTex(canvas, anisotropy, true, false);
}

/**
 * Generates high-resolution PBR color + roughness textures matching the iconic
 * orange-amber & white mottled/feathered quadruped shell in Reference Image 1.
 */
export function createSpotRobotShellMaps(
  size: number,
  anisotropy: number
): { color: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const r = document.createElement('canvas');
  r.width = size;
  r.height = size;
  const rctx = r.getContext('2d')!;

  // Rich base burnt-amber gradient coat
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#cf651a');
  grad.addColorStop(0.5, '#dd7b27');
  grad.addColorStop(1, '#c55b16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = 'rgb(112, 112, 112)';
  rctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed-fiber strands like the real coated shell
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 18 + rand() * 54;
    const tone = rand();
    ctx.strokeStyle =
      tone > 0.65
        ? 'rgba(246, 200, 140, 0.22)'
        : tone > 0.3
        ? 'rgba(155, 62, 14, 0.24)'
        : 'rgba(218, 108, 32, 0.24)';
    ctx.lineWidth = 1 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 8);
    ctx.stroke();
  }

  // Organic white dappled/spotted clusters matching Reference Image 1
  for (let p = 0; p < 52; p++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rx = (0.028 + rand() * 0.065) * size;
    const ry = (0.022 + rand() * 0.05) * size;
    const g = ctx.createRadialGradient(cx, cy, rx * 0.12, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(250, 247, 242, 0.96)');
    g.addColorStop(0.55, 'rgba(242, 236, 226, 0.72)');
    g.addColorStop(1, 'rgba(235, 196, 154, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    // Slightly smoother specular sheen over white painted accents
    rctx.fillStyle = 'rgba(85, 85, 85, 0.35)';
    rctx.beginPath();
    rctx.ellipse(cx, cy, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    rctx.fill();
  }

  // Soft brushed highlight streaks over the white & orange transitions
  for (let s = 0; s < 520; s++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.strokeStyle =
      rand() > 0.45 ? 'rgba(252, 248, 244, 0.28)' : 'rgba(130, 50, 12, 0.18)';
    ctx.lineWidth = 1.2 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14 + rand() * 34, y + (rand() - 0.5) * 6);
    ctx.stroke();
  }

  return {
    color: finalizeTex(c, anisotropy, true, true),
    roughness: finalizeTex(r, anisotropy, false, true)
  };
}

export function buildStudioTexturePack(
  envMode: StudioEnvironment,
  isDark: boolean,
  maxAnisotropy: number,
  floorRes: number
): StudioTexturePack {
  const floorMaps = createWalnutFloorMaps(floorRes, maxAnisotropy, isDark);
  const spotMaps = createSpotRobotShellMaps(Math.min(1024, floorRes), maxAnisotropy);
  return {
    walnutFloorColor: floorMaps.color,
    walnutFloorRough: floorMaps.roughness,
    walnutWood: createWalnutWoodTexture(maxAnisotropy, isDark),
    carpet: createStudioCarpetTexture(maxAnisotropy, isDark),
    mountainView: createCoimbatoreMountainsTexture(envMode, maxAnisotropy),
    dronePad: createDronePadTexture(maxAnisotropy),
    neuromlScreen: createNeuroMLMonitorTexture(maxAnisotropy),
    macbookAudit: createMacBookAuditorTexture(maxAnisotropy),
    posePoster: createPoseTrackingPosterTexture(maxAnisotropy),
    cncPanel: createCncScreenTexture(maxAnisotropy),
    hostelPlaque: createHostelPlaqueTexture(maxAnisotropy),
    phoneScreen: createMediConnectPhoneTexture(maxAnisotropy),
    spotShellColor: spotMaps.color,
    spotShellRough: spotMaps.roughness
  };
}
