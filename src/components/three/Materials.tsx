import * as THREE from 'three';

export const PALETTE = {
  obsidian: '#050508',
  cyan: '#00E5FF',
  purple: '#8B5CF6',
  gold: '#D4AF37',
  pearl: '#F5F5F7'
} as const;

let cachedEarthTex: THREE.CanvasTexture | null = null;
export function getProceduralEarthTexture(): THREE.CanvasTexture {
  if (cachedEarthTex) return cachedEarthTex;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#071b33');
  grad.addColorStop(0.5, '#041226');
  grad.addColorStop(1, '#071b33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle lat/lon holo grid
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Stylized continents (organic landmasses + glowing city hubs)
  const continents = [
    [180, 150, 95, 70],
    [250, 290, 65, 95],
    [490, 140, 85, 55],
    [520, 250, 75, 100],
    [680, 165, 145, 85],
    [790, 320, 68, 52]
  ];

  continents.forEach(([cx, cy, rx, ry], idx) => {
    ctx.save();
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 2; a += 0.25) {
      const wobble = 0.78 + 0.28 * Math.sin(a * 3 + idx * 1.7) + 0.12 * Math.cos(a * 5);
      const px = cx + Math.cos(a) * rx * wobble;
      const py = cy + Math.sin(a) * ry * wobble;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#0f3b4c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // City lights / emergency nodes
    for (let k = 0; k < 5; k++) {
      const nx = cx + (Math.sin(idx * 9 + k * 4) * rx) * 0.45;
      const ny = cy + (Math.cos(idx * 7 + k * 3) * ry) * 0.45;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = k % 2 === 0 ? '#D4AF37' : '#00E5FF';
      ctx.fill();
    }
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedEarthTex = tex;
  return tex;
}

let cachedGridTex: THREE.CanvasTexture | null = null;
export function getCircuitFloorTexture(): THREE.CanvasTexture {
  if (cachedGridTex) return cachedGridTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(212, 175, 55, 0.32)';
  for (let x = 0; x <= 512; x += 128) {
    for (let y = 0; y <= 512; y += 128) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = 8;
  cachedGridTex = tex;
  return tex;
}
