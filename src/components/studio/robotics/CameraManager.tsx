import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  STUDIO_STOP_FRAMINGS_DESKTOP,
  STUDIO_STOP_FRAMINGS_MOBILE
} from '../../../config/studio.config';
import { liveDemoController } from '../../../robotics/LiveDemo';
import { simulationManager } from '../../../robotics/SimulationManager';

let registeredPipCanvas: HTMLCanvasElement | null = null;

export function registerPipPreviewCanvas(canvas: HTMLCanvasElement | null): void {
  registeredPipCanvas = canvas;
}

interface CameraManagerProps {
  activeStop: number;
  reducedMotion: boolean;
  pointerOffset: React.MutableRefObject<{ x: number; y: number }>;
}

export const CameraManager: React.FC<CameraManagerProps> = ({
  activeStop,
  reducedMotion,
  pointerOffset
}) => {
  const { camera, scene, size, gl } = useThree();
  const targetPos = useRef(new THREE.Vector3(10.85, 7.55, 10.85));
  const targetLook = useRef(new THREE.Vector3(-2.05, 1.24, 1.18));
  const lookAtVec = useRef(new THREE.Vector3(-2.05, 1.24, 1.18));

  const pipCamera = useMemo(() => new THREE.PerspectiveCamera(58, 16 / 10, 0.08, 30), []);
  const pipTimer = useRef(0);
  const pipPixelBuf = useRef<Uint8Array | null>(null);
  const pipSizeRef = useRef({ w: 0, h: 0 });
  const pipRtRef = useRef<THREE.WebGLRenderTarget | null>(null);

  useEffect(() => {
    return () => {
      pipRtRef.current?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const snap = simulationManager.getSnapshot();
    const isMobile = size.width < 768;

    // 1. Advance coordinated 55s Live Demo timeline if running
    liveDemoController.update(dt);

    // 2. Resolve Main Viewport Camera by Active Control Mode + Camera Selection
    const bank = isMobile ? STUDIO_STOP_FRAMINGS_MOBILE : STUDIO_STOP_FRAMINGS_DESKTOP;
    const stopFrame = bank[Math.min(activeStop, bank.length - 1)] ?? bank[0];

    if (snap.controlMode === 'robot') {
      const rp = simulationManager.robotPos;
      const ry = simulationManager.robotYaw;
      const camMode = snap.robotCamera;

      if (camMode === 'isometric') {
        targetPos.current.set(stopFrame.pos[0], stopFrame.pos[1], stopFrame.pos[2]);
        targetLook.current.set(stopFrame.target[0], stopFrame.target[1], stopFrame.target[2]);
      } else if (camMode === 'fpv') {
        const fx = rp.x + Math.sin(ry) * 0.25;
        const fz = rp.z + Math.cos(ry) * 0.25;
        targetPos.current.set(fx, 0.54, fz);
        targetLook.current.set(rp.x + Math.sin(ry) * 2.4, 0.36, rp.z + Math.cos(ry) * 2.4);
      } else if (camMode === 'top') {
        targetPos.current.set(rp.x + 0.01, 6.2, rp.z + 0.01);
        targetLook.current.set(rp.x, 0.2, rp.z);
      } else {
        // Low 3/4 side-rear follow camera showcasing articulated 4-leg Spot gait
        const cx = THREE.MathUtils.clamp(
          rp.x - Math.sin(ry) * 1.25 + Math.cos(ry) * 1.15,
          -2.65,
          4.8
        );
        const cz = THREE.MathUtils.clamp(
          rp.z - Math.cos(ry) * 1.25 - Math.sin(ry) * 1.15,
          -2.65,
          4.8
        );
        targetPos.current.set(cx, 1.05, cz);
        targetLook.current.set(rp.x, 0.34, rp.z);
      }
    } else if (snap.controlMode === 'drone') {
      const dp = simulationManager.dronePos;
      const dy = simulationManager.droneYaw;
      const camMode = snap.droneCamera;

      if (camMode === 'isometric') {
        targetPos.current.set(stopFrame.pos[0], stopFrame.pos[1], stopFrame.pos[2]);
        targetLook.current.set(stopFrame.target[0], stopFrame.target[1], stopFrame.target[2]);
      } else if (camMode === 'fpv') {
        targetPos.current.set(dp.x + Math.sin(dy) * 0.2, Math.max(0.28, dp.y - 0.04), dp.z + Math.cos(dy) * 0.2);
        targetLook.current.set(dp.x + Math.sin(dy) * 2.8, Math.max(0.1, dp.y - 0.45), dp.z + Math.cos(dy) * 2.8);
      } else if (camMode === 'top') {
        targetPos.current.set(dp.x + 0.01, Math.max(5.5, dp.y + 3.2), dp.z + 0.01);
        targetLook.current.set(dp.x, 0.25, dp.z);
      } else if (camMode === 'inspection') {
        targetPos.current.set(
          THREE.MathUtils.clamp(dp.x + 1.8, -2.4, 4.8),
          Math.max(1.25, dp.y + 0.65),
          THREE.MathUtils.clamp(dp.z + 1.8, -2.4, 4.8)
        );
        targetLook.current.set(dp.x, dp.y, dp.z);
      } else {
        // 3/4 chase camera behind & slightly above drone to showcase nav lights and banking
        const cx = THREE.MathUtils.clamp(
          dp.x - Math.sin(dy) * 1.35 + Math.cos(dy) * 0.95,
          -2.6,
          5.2
        );
        const cz = THREE.MathUtils.clamp(
          dp.z - Math.cos(dy) * 1.35 - Math.sin(dy) * 0.95,
          -2.6,
          5.2
        );
        targetPos.current.set(cx, Math.max(1.15, dp.y + 0.68), cz);
        targetLook.current.set(dp.x, dp.y, dp.z);
      }
    } else if (snap.demoStatus === 'running' && snap.demoElapsed >= 4 && snap.demoElapsed <= 48) {
      // Gentle cinematic full-studio framing during coordinated demo
      targetPos.current.set(stopFrame.pos[0], stopFrame.pos[1], stopFrame.pos[2]);
      targetLook.current.set(stopFrame.target[0], stopFrame.target[1], stopFrame.target[2]);
    } else {
      // Preserved exact portfolio camera stops + subtle ~2 deg parallax
      const parallax = reducedMotion || isMobile ? 0 : activeStop === 0 ? 0.24 : 0.09;
      targetPos.current.set(
        stopFrame.pos[0] + pointerOffset.current.x * parallax,
        stopFrame.pos[1] - pointerOffset.current.y * parallax * 0.65,
        stopFrame.pos[2] - pointerOffset.current.x * parallax
      );
      targetLook.current.set(stopFrame.target[0], stopFrame.target[1], stopFrame.target[2]);
    }

    const lerpSpeed = reducedMotion ? 1 : 4.6 * dt;
    camera.position.lerp(targetPos.current, lerpSpeed);
    lookAtVec.current.lerp(targetLook.current, lerpSpeed);
    camera.lookAt(lookAtVec.current);

    // 3. Secondary Live Three.js Camera Feed (Rendered ONLY when PiP preview canvas is mounted & active)
    if (!snap.pipOpen || !registeredPipCanvas || document.hidden) return;
    pipTimer.current += dt;
    if (pipTimer.current < 0.075) return; // ~13 FPS lightweight secondary sensor feed
    pipTimer.current = 0;

    const targetW = snap.pipExpanded ? 320 : 192;
    const targetH = snap.pipExpanded ? 190 : 114;

    if (!pipRtRef.current || pipSizeRef.current.w !== targetW || pipSizeRef.current.h !== targetH) {
      pipRtRef.current?.dispose();
      pipRtRef.current = new THREE.WebGLRenderTarget(targetW, targetH, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      });
      pipPixelBuf.current = new Uint8Array(targetW * targetH * 4);
      pipSizeRef.current = { w: targetW, h: targetH };
    }

    if (registeredPipCanvas.width !== targetW || registeredPipCanvas.height !== targetH) {
      registeredPipCanvas.width = targetW;
      registeredPipCanvas.height = targetH;
    }

    const useDroneFeed =
      snap.controlMode === 'drone' ||
      (snap.demoStatus === 'running' && snap.demoElapsed >= 14 && snap.demoElapsed <= 46);

    if (useDroneFeed) {
      const dp = simulationManager.dronePos;
      const dy = simulationManager.droneYaw;
      pipCamera.position.set(dp.x + Math.sin(dy) * 0.19, Math.max(0.24, dp.y - 0.04), dp.z + Math.cos(dy) * 0.19);
      pipCamera.lookAt(dp.x + Math.sin(dy) * 2.2, Math.max(0.12, dp.y - 0.55), dp.z + Math.cos(dy) * 2.2);
    } else {
      const rp = simulationManager.robotPos;
      const ry = simulationManager.robotYaw;
      pipCamera.position.set(rp.x + Math.sin(ry) * 0.25, 0.52, rp.z + Math.cos(ry) * 0.25);
      pipCamera.lookAt(rp.x + Math.sin(ry) * 2.4, 0.34, rp.z + Math.cos(ry) * 2.4);
    }
    pipCamera.aspect = targetW / targetH;
    pipCamera.updateProjectionMatrix();

    const prevRt = gl.getRenderTarget();
    gl.setRenderTarget(pipRtRef.current);
    gl.render(scene, pipCamera);
    const buf = pipPixelBuf.current;
    if (buf) {
      gl.readRenderTargetPixels(pipRtRef.current, 0, 0, targetW, targetH, buf);
      gl.setRenderTarget(prevRt);
      const ctx = registeredPipCanvas.getContext('2d');
      if (ctx) {
        const img = ctx.createImageData(targetW, targetH);
        const rowBytes = targetW * 4;
        // Flip WebGL bottom-up scanlines cleanly for 2D canvas display
        for (let row = 0; row < targetH; row++) {
          const srcOff = (targetH - 1 - row) * rowBytes;
          const dstOff = row * rowBytes;
          img.data.set(buf.subarray(srcOff, srcOff + rowBytes), dstOff);
        }
        ctx.putImageData(img, 0, 0);
      }
    } else {
      gl.setRenderTarget(prevRt);
    }
  });

  return null;
};
