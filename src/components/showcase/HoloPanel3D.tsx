import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface HoloPanel3DProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  eyebrow: string;
  title: string;
  detail: string;
  badge?: string;
  accent?: string;
  width?: number;
  height?: number;
  phaseOffset?: number;
  reducedMotion?: boolean;
}

/**
 * Reusable pure-WebGL holographic 3D UI panel built via high-DPI CanvasTexture.
 * Includes animated cyan scanlines, glowing corner brackets, and float motion
 * without React 19 DOM portal side-effects.
 */
export const HoloPanel3D: React.FC<HoloPanel3DProps> = ({
  position,
  rotation = [0, 0, 0],
  eyebrow,
  title,
  detail,
  badge,
  accent = '#00D9FF',
  width = 1.9,
  height = 0.86,
  phaseOffset = 0,
  reducedMotion = false
}) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const scanRef = useRef<THREE.Mesh | null>(null);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 290;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Translucent deep cockpit glass backdrop
      const grad = ctx.createLinearGradient(0, 0, 640, 290);
      grad.addColorStop(0, 'rgba(6, 22, 32, 0.88)');
      grad.addColorStop(1, 'rgba(3, 12, 18, 0.82)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 290);

      // Subtle internal horizontal scan grid
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let y = 18; y < 290; y += 16) {
        ctx.beginPath();
        ctx.moveTo(14, y);
        ctx.lineTo(626, y);
        ctx.stroke();
      }

      // Outer border
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, 632, 282);
      ctx.globalAlpha = 1;

      // Golden corner accents
      ctx.strokeStyle = '#FFCA55';
      ctx.lineWidth = 5;
      const c = 26;
      ctx.beginPath();
      ctx.moveTo(4, c);
      ctx.lineTo(4, 4);
      ctx.lineTo(c, 4);
      ctx.moveTo(636 - c, 4);
      ctx.lineTo(636, 4);
      ctx.lineTo(636, c);
      ctx.moveTo(4, 286 - c);
      ctx.lineTo(4, 286);
      ctx.lineTo(c, 286);
      ctx.moveTo(636 - c, 286);
      ctx.lineTo(636, 286);
      ctx.lineTo(636, 286 - c);
      ctx.stroke();

      // Eyebrow tag
      ctx.fillStyle = accent;
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(eyebrow.toUpperCase(), 32, 54);

      // Optional simulated/verified badge pill at top right
      if (badge) {
        ctx.font = '600 16px "JetBrains Mono", monospace';
        const bw = Math.min(260, ctx.measureText(badge).width + 26);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.16)';
        ctx.fillRect(608 - bw, 28, bw, 32);
        ctx.strokeStyle = 'rgba(255, 202, 85, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(608 - bw, 28, bw, 32);
        ctx.fillStyle = '#FFCA55';
        ctx.fillText(badge, 621 - bw, 50);
      }

      // Main title
      ctx.fillStyle = '#F5F5F5';
      ctx.font = '700 32px "Space Grotesk", "Inter", sans-serif';
      ctx.fillText(title, 32, 126);

      // Accent rule
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(32, 150, 74, 3);

      // Detail line (wrapped if needed)
      ctx.fillStyle = '#A8B2BA';
      ctx.font = '500 22px "Inter", sans-serif';
      const words = detail.split(' ');
      let line = '';
      let y = 198;
      for (let i = 0; i < words.length; i++) {
        const test = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(test).width > 576 && line) {
          ctx.fillText(line, 32, y);
          line = words[i];
          y += 32;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 32, y);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [eyebrow, title, detail, badge, accent]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y = position[1] + Math.sin(t * 1.15 + phaseOffset) * 0.085;
    }
    if (scanRef.current && !reducedMotion) {
      const cycle = ((t * 0.55 + phaseOffset) % 1) - 0.5;
      scanRef.current.position.y = cycle * (height * 0.88);
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent opacity={0.94} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Moving subtle holographic scanline */}
      <mesh ref={scanRef} position={[0, 0, 0.008]}>
        <planeGeometry args={[width * 0.94, 0.014]} />
        <meshBasicMaterial color={accent} transparent opacity={0.45} toneMapped={false} />
      </mesh>
    </group>
  );
};
