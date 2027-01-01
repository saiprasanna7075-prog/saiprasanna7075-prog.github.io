import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { STUDIO_ENV_CONFIG } from '../../config/studio.config';
import { simulationManager } from '../../robotics/SimulationManager';
import { QualityLevel, StudioEnvironment } from '../../types/portfolio';
import { getQualityProfile } from '../../utils/quality';
import { AgriShieldDronePad } from '../studio/projects/AgriShieldDronePad';
import { FallDetectionCornerRig } from '../studio/projects/FallDetectionCornerRig';
import { RightStudioInventions } from '../studio/projects/RightStudioInventions';
import { WorkstationTechProps } from '../studio/projects/WorkstationTechProps';
import { CameraManager } from '../studio/robotics/CameraManager';
import { QuadrupedRobot } from '../studio/robotics/QuadrupedRobot';
import { RobotSensorSystem } from '../studio/robotics/RobotSensorSystem';
import { StudioFurniture } from '../studio/StudioFurniture';
import { StudioLighting } from '../studio/StudioLighting';
import { StudioRoomShell } from '../studio/StudioRoomShell';
import { buildStudioTexturePack } from '../studio/studioTextures';

export type RoomControlMode = 'none' | 'rover' | 'drone';

export interface DriveControlsInput {
  forward: number;
  turn: number;
  ascend: number;
  hopTrigger: number;
  scanTrigger: number;
}

interface IsometricRoomCanvasProps {
  activeStop: number;
  openDrawerIdx: number | null;
  theme: 'dark' | 'light';
  envMode?: StudioEnvironment;
  qualityLevel?: QualityLevel;
  driveMode: boolean;
  controlMode?: RoomControlMode;
  driveInputRef: React.MutableRefObject<DriveControlsInput>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop?: (stopIdx: number | null) => void;
  onCycleEnv?: () => void;
  onOpenNotes?: () => void;
  onAudioCue?: (cue: 'switch' | 'drone' | 'cnc' | 'robot') => void;
}

const StudioSceneContent: React.FC<
  IsometricRoomCanvasProps & {
    floorRes: number;
    shadows: boolean;
    shadowSize: number;
    envResolution: number;
    bloom: boolean;
  }
> = ({
  activeStop,
  openDrawerIdx,
  theme,
  envMode = 'sunset',
  reducedMotion,
  onSelectStop,
  onHoverStop,
  onCycleEnv,
  onOpenNotes,
  onAudioCue,
  floorRes,
  shadows,
  shadowSize,
  envResolution,
  bloom
}) => {
  const { gl } = useThree();
  const isDark = theme === 'dark';

  const [hoveredObj, setHoveredObj] = useState<number | null>(null);
  const [deskLampOn, setDeskLampOn] = useState(true);
  const [floorLampLevel, setFloorLampLevel] = useState(1.0);
  const [curtainsClosed, setCurtainsClosed] = useState(false);

  const keysPressed = useRef<Record<string, boolean>>({});
  const pointerOffset = useRef({ x: 0, y: 0 });

  const maxAniso = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);
  const textures = useMemo(
    () => buildStudioTexturePack(envMode, isDark, maxAniso, floorRes),
    [envMode, isDark, maxAniso, floorRes]
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  useEffect(() => {
    gl.toneMappingExposure = STUDIO_ENV_CONFIG[envMode].exposure;
  }, [envMode, gl]);

  useEffect(() => {
    gl.domElement.style.cursor = hoveredObj !== null ? 'pointer' : 'auto';
    onHoverStop?.(hoveredObj);
    return () => {
      gl.domElement.style.cursor = 'auto';
    };
  }, [hoveredObj, gl, onHoverStop]);

  // Unified single-owner keyboard dispatcher for Drive Robot & Fly Drone modes
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      keysPressed.current[key] = true;

      const snap = simulationManager.getSnapshot();
      if (snap.controlMode === 'none') return;

      if (key === 'escape') {
        simulationManager.setControlMode('none');
      } else if (key === 'c') {
        simulationManager.cycleActiveCamera();
      } else if (key === 'r') {
        if (snap.controlMode === 'robot') simulationManager.returnRobotHome(false);
        else simulationManager.droneLand();
      } else if (key === 'p') {
        if (snap.controlMode === 'robot') simulationManager.startRobotPatrol();
        else simulationManager.startDroneAutonomousFlight();
      } else if (key === 'x') {
        if (snap.controlMode === 'robot') simulationManager.stopRobotMovement();
        else simulationManager.brakeAndHoverDrone();
      } else if (key === ' ') {
        e.preventDefault();
        if (snap.controlMode === 'robot') simulationManager.toggleRobotSit();
        else simulationManager.toggleDroneTakeoffOrLand();
      } else if (key === 'f' && snap.controlMode === 'drone') {
        simulationManager.droneScanPulse = 1;
      }
    };

    const up = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    const move = (e: PointerEvent) => {
      pointerOffset.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerOffset.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  const handleSelectWithAudio = (stopIdx: number) => {
    onSelectStop(stopIdx);
    if (stopIdx === 1) onAudioCue?.('drone');
    else if (stopIdx === 4) onAudioCue?.('cnc');
    else if (stopIdx === 7) onAudioCue?.('robot');
  };

  return (
    <group>
      <CameraManager
        activeStop={activeStop}
        reducedMotion={reducedMotion}
        pointerOffset={pointerOffset}
      />

      <StudioLighting
        envMode={envMode}
        isDark={isDark}
        shadowMapSize={shadowSize}
        shadows={shadows}
        envResolution={envResolution}
        deskLampOn={deskLampOn}
        floorLampLevel={floorLampLevel}
      />

      <StudioRoomShell
        textures={textures}
        envMode={envMode}
        isDark={isDark}
        curtainsClosed={curtainsClosed}
        onToggleCurtains={() => {
          setCurtainsClosed((v) => !v);
          onAudioCue?.('switch');
        }}
        onCycleEnv={() => {
          onCycleEnv?.();
          onAudioCue?.('switch');
        }}
        reducedMotion={reducedMotion}
      />

      <StudioFurniture
        textures={textures}
        openDrawerIdx={openDrawerIdx}
        deskLampOn={deskLampOn}
        floorLampLevel={floorLampLevel}
        onToggleDeskLamp={() => {
          setDeskLampOn((v) => !v);
          onAudioCue?.('switch');
        }}
        onCycleFloorLamp={() => {
          setFloorLampLevel((v) => (v > 1.1 ? 0.35 : v > 0.7 ? 1.25 : 1.0));
          onAudioCue?.('switch');
        }}
        onSelectStop={handleSelectWithAudio}
        onOpenNotes={() => onOpenNotes?.()}
        onHoverChange={setHoveredObj}
        reducedMotion={reducedMotion}
      />

      <AgriShieldDronePad
        textures={textures}
        activeStop={activeStop}
        hoveredStop={hoveredObj}
        keysPressed={keysPressed}
        reducedMotion={reducedMotion}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
      />

      <QuadrupedRobot
        textures={textures}
        activeStop={activeStop}
        hoveredStop={hoveredObj}
        keysPressed={keysPressed}
        reducedMotion={reducedMotion}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
      />

      <RobotSensorSystem />

      <WorkstationTechProps
        textures={textures}
        activeStop={activeStop}
        hoveredStop={hoveredObj}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
      />

      <FallDetectionCornerRig
        textures={textures}
        activeStop={activeStop}
        hoveredStop={hoveredObj}
        reducedMotion={reducedMotion}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
      />

      <RightStudioInventions
        textures={textures}
        activeStop={activeStop}
        hoveredStop={hoveredObj}
        reducedMotion={reducedMotion}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
      />

      {bloom && !reducedMotion && (
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={0.95} mipmapBlur intensity={0.26} />
        </EffectComposer>
      )}
    </group>
  );
};

export const IsometricRoomCanvas: React.FC<IsometricRoomCanvasProps> = (props) => {
  const qualityKey: QualityLevel = props.qualityLevel ?? 'high';
  const profile = getQualityProfile(qualityKey);
  const floorRes = qualityKey === 'ultra' || qualityKey === 'high' ? 2048 : 1024;

  return (
    <Canvas
      shadows={profile.shadows ? 'percentage' : false}
      dpr={profile.dpr}
      camera={{ position: [10.85, 7.55, 10.85], fov: 29, near: 0.1, far: 65 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04
      }}
      className="h-full w-full"
    >
      <StudioSceneContent
        {...props}
        floorRes={floorRes}
        shadows={profile.shadows}
        shadowSize={profile.shadowSize}
        envResolution={profile.envResolution}
        bloom={profile.bloom}
      />
    </Canvas>
  );
};
