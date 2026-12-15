import * as THREE from 'three';

export const PALETTE = {
  obsidian: '#0C141A',
  cyan: '#0F766E',
  purple: '#8B5CF6',
  gold: '#B87320',
  pearl: '#FAF6EE'
} as const;

export function getMuseumFloorTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isLight ? '#efe8d8' : '#0f1b24';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic stone veining
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    const y0 = (i / 18) * 512;
    ctx.moveTo(0, y0);
    for (let x = 0; x <= 512; x += 64) {
      const dy = Math.sin(x * 0.02 + i) * 14 + Math.cos(x * 0.05 - i) * 6;
      ctx.lineTo(x, y0 + dy);
    }
    ctx.strokeStyle = isLight ? 'rgba(184, 115, 32, 0.07)' : 'rgba(224, 161, 74, 0.06)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Architectural tile seams
  ctx.strokeStyle = isLight ? 'rgba(184, 115, 32, 0.14)' : 'rgba(224, 161, 74, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function getSkyDomeTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (isLight) {
    grad.addColorStop(0, '#dfd4be');
    grad.addColorStop(0.45, '#f2eadb');
    grad.addColorStop(0.75, '#faf6ee');
    grad.addColorStop(1, '#e8dcc7');
  } else {
    grad.addColorStop(0, '#070e14');
    grad.addColorStop(0.45, '#0c1821');
    grad.addColorStop(0.75, '#132430');
    grad.addColorStop(1, '#091218');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
