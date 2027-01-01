import { QualityLevel, StudioEnvironment } from '../types/portfolio';

export interface StudioEnvSettings {
  id: StudioEnvironment;
  label: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mountainFar: string;
  mountainMid: string;
  mountainNear: string;
  cityGlow: number;
  cloudColor: string;
  cloudOpacity: number;
  rainOpacity: number;
  ambientIntensity: number;
  ambientColor: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sunIntensity: number;
  sunColor: string;
  sunPos: [number, number, number];
  windowLightIntensity: number;
  windowLightColor: string;
  lampMultiplier: number;
  exposure: number;
}

export const STUDIO_ENV_CONFIG: Record<StudioEnvironment, StudioEnvSettings> = {
  sunset: {
    id: 'sunset',
    label: 'Sunset',
    skyTop: '#161b33',
    skyMid: '#373e6b',
    skyHorizon: '#d97a54',
    mountainFar: '#3d456b',
    mountainMid: '#262d4a',
    mountainNear: '#15192b',
    cityGlow: 0.92,
    cloudColor: '#e89b78',
    cloudOpacity: 0.55,
    rainOpacity: 0,
    ambientIntensity: 0.22,
    ambientColor: '#ffd4b2',
    hemiSky: '#c7b8d4',
    hemiGround: '#1a120d',
    hemiIntensity: 0.28,
    sunIntensity: 0.56,
    sunColor: '#ffbe8a',
    sunPos: [-8, 5.5, 4],
    windowLightIntensity: 1.65,
    windowLightColor: '#8ba4e0',
    lampMultiplier: 1.08,
    exposure: 1.04
  },
  morning: {
    id: 'morning',
    label: 'Morning',
    skyTop: '#4c86c6',
    skyMid: '#86b7e3',
    skyHorizon: '#f8dfc2',
    mountainFar: '#6b8cb3',
    mountainMid: '#48658a',
    mountainNear: '#2c415e',
    cityGlow: 0.12,
    cloudColor: '#ffffff',
    cloudOpacity: 0.72,
    rainOpacity: 0,
    ambientIntensity: 0.42,
    ambientColor: '#fff5e8',
    hemiSky: '#dff0ff',
    hemiGround: '#4a3525',
    hemiIntensity: 0.56,
    sunIntensity: 1.15,
    sunColor: '#fff0d6',
    sunPos: [-9, 8.5, 5],
    windowLightIntensity: 2.35,
    windowLightColor: '#fff2de',
    lampMultiplier: 0.55,
    exposure: 1.04
  },
  night: {
    id: 'night',
    label: 'Night',
    skyTop: '#050712',
    skyMid: '#0b1228',
    skyHorizon: '#182442',
    mountainFar: '#121a30',
    mountainMid: '#0c1222',
    mountainNear: '#070a14',
    cityGlow: 1.2,
    cloudColor: '#36456b',
    cloudOpacity: 0.28,
    rainOpacity: 0,
    ambientIntensity: 0.1,
    ambientColor: '#a8bce0',
    hemiSky: '#3b4e7a',
    hemiGround: '#0d0907',
    hemiIntensity: 0.14,
    sunIntensity: 0.24,
    sunColor: '#8fb0eb',
    sunPos: [-7, 7, 3],
    windowLightIntensity: 0.85,
    windowLightColor: '#5c82cf',
    lampMultiplier: 1.25,
    exposure: 0.92
  },
  rain: {
    id: 'rain',
    label: 'Rain',
    skyTop: '#161f29',
    skyMid: '#2a3746',
    skyHorizon: '#566473',
    mountainFar: '#323f4d',
    mountainMid: '#232d38',
    mountainNear: '#141a21',
    cityGlow: 0.65,
    cloudColor: '#768494',
    cloudOpacity: 0.85,
    rainOpacity: 0.92,
    ambientIntensity: 0.18,
    ambientColor: '#c4d4e3',
    hemiSky: '#6e8194',
    hemiGround: '#16110e',
    hemiIntensity: 0.26,
    sunIntensity: 0.3,
    sunColor: '#b5c8db',
    sunPos: [-7, 8, 4],
    windowLightIntensity: 1.15,
    windowLightColor: '#8ba8c4',
    lampMultiplier: 1.15,
    exposure: 0.94
  }
};

export interface StudioCameraFrame {
  pos: [number, number, number];
  target: [number, number, number];
}

// Named default transforms matching exact object coordinates inside Sai's Invention Studio
export const STUDIO_OBJECTS = {
  dronePad: [-1.45, 0.02, 1.85] as [number, number, number],
  leftDesk: [-2.22, 0, -0.02] as [number, number, number],
  monitor: [-2.35, 1.54, -0.68] as [number, number, number],
  macbook: [-2.18, 1.38, 0.12] as [number, number, number],
  phoneStand: [-2.16, 1.34, 0.84] as [number, number, number],
  cornerCamera: [-2.82, 3.16, -2.82] as [number, number, number],
  poseDisplay: [-1.62, 2.52, -2.94] as [number, number, number],
  floorLamp: [-2.46, 0, -2.44] as [number, number, number],
  rightBench: [1.18, 0, -2.48] as [number, number, number],
  cncMill: [1.9, 0.88, -2.42] as [number, number, number],
  careBuddyShelf: [1.62, 1.98, -2.72] as [number, number, number],
  hostelTable: [1.52, 0, 1.48] as [number, number, number]
};

export const STUDIO_STOP_FRAMINGS_DESKTOP: StudioCameraFrame[] = [
  { pos: [10.85, 7.55, 10.85], target: [-2.05, 1.24, 1.18] }, // 00 Complete Studio Overview
  { pos: [2.1, 2.45, 5.2], target: [-1.65, 0.35, 1.75] }, // 01 AgriShield AI Drone & Pad
  { pos: [1.15, 2.15, 1.25], target: [-2.35, 1.48, -0.68] }, // 02 NeuroML Studio 27" Monitor
  { pos: [1.15, 2.95, 1.35], target: [-1.85, 2.58, -2.85] }, // 03 Fall Detection Camera + Pose Display
  { pos: [4.35, 2.45, 1.15], target: [1.58, 1.22, -2.35] }, // 04 Smart Predictive Maint. CNC Mill
  { pos: [4.55, 2.85, 4.85], target: [1.15, 0.92, 1.48] }, // 05 Hostel Management Campus Model
  { pos: [1.25, 2.05, 1.85], target: [-2.22, 1.36, 0.12] }, // 06 AI Answer Auditor 16" MacBook Pro
  { pos: [3.2, 2.5, 0.85], target: [1.45, 1.96, -2.72] }, // 07 CareBridge AI CareBuddy Robot
  { pos: [1.15, 1.98, 2.35], target: [-2.22, 1.34, 0.84] }, // 08 MediConnect 2.0 Phone Stand
  { pos: [1.55, 1.75, 3.1], target: [-2.25, 0.62, 0.88] }, // 09 Skills Drawers
  { pos: [3.8, 2.85, 1.55], target: [0.85, 2.25, -2.65] }, // 10 Bookshelves & Studio Milestones
  { pos: [9.95, 7.25, 9.95], target: [0.0, 1.35, 0.0] } // 11 Outro Pullback
];

export const STUDIO_STOP_FRAMINGS_MOBILE: StudioCameraFrame[] = [
  { pos: [12.3, 9.1, 12.3], target: [-0.08, -0.35, 0.08] },
  { pos: [2.7, 3.05, 6.0], target: [-1.45, 0.1, 1.85] },
  { pos: [1.85, 2.85, 1.9], target: [-2.35, 1.15, -0.68] },
  { pos: [1.85, 3.4, 2.1], target: [-1.85, 2.15, -2.85] },
  { pos: [4.95, 3.1, 1.9], target: [1.85, 0.9, -2.35] },
  { pos: [5.15, 3.35, 5.5], target: [1.52, 0.6, 1.48] },
  { pos: [1.95, 2.75, 2.5], target: [-2.18, 1.05, 0.12] },
  { pos: [3.85, 3.1, 1.65], target: [1.62, 1.65, -2.72] },
  { pos: [1.8, 2.65, 2.95], target: [-2.16, 1.02, 0.84] },
  { pos: [2.2, 2.45, 3.7], target: [-2.25, 0.4, 0.88] },
  { pos: [4.4, 3.4, 2.2], target: [1.0, 1.9, -2.65] },
  { pos: [11.2, 8.3, 11.2], target: [0.0, 0.4, 0.0] }
];

export const STUDIO_QUALITY_LABELS: Record<QualityLevel, string> = {
  ultra: '4K Ultra',
  high: 'High',
  medium: 'Medium',
  low: 'Mobile'
};

export const STUDIO_LOADING_STAGES = [
  'Preparing the room',
  'Loading realistic materials',
  'Setting up the workstation',
  'Connecting the devices',
  'Initializing the drone',
  'Waking up CareBuddy',
  'Preparing the lighting'
];
