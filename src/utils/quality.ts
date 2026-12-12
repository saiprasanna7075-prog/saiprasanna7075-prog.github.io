import { QualityLevel } from '../types/portfolio';

export interface QualityProfile {
  level: QualityLevel;
  label: string;
  dpr: [number, number];
  shadows: boolean;
  shadowSize: number;
  bloom: boolean;
  reflectorResolution: number;
  useReflector: boolean;
  starCount: number;
  welcomeParticles: number;
  envResolution: number;
  geometryDetail: number; // multiplier for segments / LOD
}

export function getQualityProfile(level: QualityLevel): QualityProfile {
  const deviceDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  switch (level) {
    case 'low':
      return {
        level: 'low',
        label: 'LOW',
        dpr: [1, 1],
        shadows: false,
        shadowSize: 512,
        bloom: false,
        reflectorResolution: 256,
        useReflector: false,
        starCount: 350,
        welcomeParticles: 1100,
        envResolution: 64,
        geometryDetail: 0.65
      };
    case 'medium':
      return {
        level: 'medium',
        label: 'MEDIUM',
        dpr: [1, Math.min(deviceDpr, 1.5)],
        shadows: true,
        shadowSize: 1024,
        bloom: false,
        reflectorResolution: 512,
        useReflector: true,
        starCount: 700,
        welcomeParticles: 1800,
        envResolution: 128,
        geometryDetail: 0.85
      };
    case 'high':
      return {
        level: 'high',
        label: 'HIGH',
        dpr: [1, Math.min(deviceDpr, 2)],
        shadows: true,
        shadowSize: 2048,
        bloom: true,
        reflectorResolution: 768,
        useReflector: true,
        starCount: 1200,
        welcomeParticles: 2600,
        envResolution: 256,
        geometryDetail: 1
      };
    case 'ultra':
      return {
        level: 'ultra',
        label: 'ULTRA 4K',
        dpr: [1.5, Math.min(Math.max(deviceDpr, 2), 3)],
        shadows: true,
        shadowSize: 2048,
        bloom: true,
        reflectorResolution: 1024,
        useReflector: true,
        starCount: 1800,
        welcomeParticles: 3600,
        envResolution: 512,
        geometryDetail: 1.25
      };
  }
}

export function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function isLikelyLowEndDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 4;
  const isSmallMobile = window.innerWidth < 640;
  return cores <= 2 && isSmallMobile;
}
