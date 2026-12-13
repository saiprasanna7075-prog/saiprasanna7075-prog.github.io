import * as THREE from 'three';

export const PALETTE = {
  obsidian: '#050508',
  cyan: '#00E5FF',
  purple: '#8B5CF6',
  gold: '#D4AF37',
  pearl: '#F5F5F7'
} as const;

let cachedGridTex: THREE.CanvasTexture | null = null;
export function getCircuitFloorTexture(): THREE.CanvasTexture {
  if (cachedGridTex) return cachedGridTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.18)';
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

  ctx.fillStyle = 'rgba(212, 175, 55, 0.35)';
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
  tex.repeat.set(14, 14);
  tex.anisotropy = 8;
  cachedGridTex = tex;
  return tex;
}
