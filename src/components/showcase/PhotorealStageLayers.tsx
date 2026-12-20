import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Reliable same-origin texture loader via fetch -> Blob -> ObjectURL -> Image -> THREE.Texture.
 * Prevents Brave/Chrome HTTP cache CORS conflicts that cause blank dark planes.
 */
export function useStagePhotoTexture(url: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    let createdTex: THREE.Texture | null = null;

    const load = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (!active) return;

        objectUrl = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          if (!active) {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            return;
          }
          const tex = new THREE.Texture(img);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          tex.needsUpdate = true;
          createdTex = tex;
          setTexture(tex);
          if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
            objectUrl = null;
          }
        };
        img.src = objectUrl;
      } catch {
        // Silent graceful fallback to dark atmospheric color
      }
    };

    void load();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (createdTex) createdTex.dispose();
    };
  }, [url]);

  return texture;
}

/**
 * Creates a smooth radial vignette alphaMap so photorealistic 3D depth plates
 * melt seamlessly into the #030B10 midnight environment with zero hard edges.
 */
function createRadialVignetteAlpha(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 36, 128, 128, 126);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#b8b8b8');
  grad.addColorStop(0.78, '#383838');
  grad.addColorStop(1, '#000000');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

interface PhotorealBackdropProps {
  imageUrl: string;
  position?: [number, number, number];
  size?: [number, number];
  opacity?: number;
  tint?: string;
  reducedMotion?: boolean;
}

/**
 * Feathered 2.5D photorealistic environment plate floating behind the hero 3D diorama,
 * creating atmospheric Unreal Engine depth and real-world material context.
 */
export const PhotorealBackdrop: React.FC<PhotorealBackdropProps> = ({
  imageUrl,
  position = [0.2, 1.45, -3.6],
  size = [10.8, 6.1],
  opacity = 0.52,
  tint = '#d8e4ea',
  reducedMotion = false
}) => {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const tex = useStagePhotoTexture(imageUrl);
  const alphaMap = useMemo(() => createRadialVignetteAlpha(), []);

  useEffect(() => () => alphaMap.dispose(), [alphaMap]);

  useFrame(({ clock }) => {
    if (!meshRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    meshRef.current.position.x = position[0] + Math.sin(t * 0.22) * 0.08;
    meshRef.current.position.y = position[1] + Math.cos(t * 0.18) * 0.05;
  });

  if (!tex) return null;

  return (
    <mesh ref={meshRef} position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={tex}
        alphaMap={alphaMap}
        transparent
        opacity={opacity}
        color={tint}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
};
