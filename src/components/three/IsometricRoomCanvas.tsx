import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { QualityLevel, StudioEnvironment } from '../../types/portfolio';
import {
  STUDIO_ENV_CONFIG,
  STUDIO_STOP_FRAMINGS_DESKTOP,
  STUDIO_STOP_FRAMINGS_MOBILE
} from '../../config/studio.config';
import { getQualityProfile } from '../../utils/quality';
import { buildStudioTexturePack } from '../studio/studioTextures';
import { StudioRoomShell } from '../studio/StudioRoomShell';
import { StudioLighting } from '../studio/StudioLighting';
import { StudioFurniture } from '../studio/StudioFurniture';
import { AgriShieldDronePad } from '../studio/projects/AgriShieldDronePad';
import { WorkstationTechProps } from '../studio/projects/WorkstationTechProps';
import { FallDetectionCornerRig } from '../studio/projects/FallDetectionCornerRig';
import { RightStudioInventions } from '../studio/projects/RightStudioInventions';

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
  IsometricRoomCanvasProps & { floorRes: number; shadows: boolean; shadowSize: number; envResolution: number; bloom: boolean }
> = ({
  activeStop,
  openDrawerIdx,
  theme,
  envMode = 'sunset',
  driveMode,
  controlMode,
  driveInputRef,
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
  const { camera, size, gl } = useThree();
  const isDark = theme === 'dark';
  const activeControl: RoomControlMode = controlMode ?? (driveMode ? 'rover' : 'none');

  const [hoveredObj, setHoveredObj] = useState<number | null>(null);
  const [deskLampOn, setDeskLampOn] = useState(true);
  const [floorLampLevel, setFloorLampLevel] = useState(1.0);
  const [curtainsClosed, setCurtainsClosed] = useState(false);

  const keysPressed = useRef<Record<string, boolean>>({});
  const pointerOffset = useRef({ x: 0, y: 0 });
  const lookAtVec = useRef(new THREE.Vector3(-1.52, 1.28, 0.18));
  const targetPos = useRef(new THREE.Vector3(9.55, 6.65, 9.55));
  const targetLook = useRef(new THREE.Vector3(-1.52, 1.28, 0.18));

  const liveDronePos = useRef(new THREE.Vector3(-1.45, 0.22, 1.85));
  const liveRobotPos = useRef(new THREE.Vector3(-0.35, 0, 1.55));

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

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const isMobile = size.width < 768;

    if (activeControl === 'rover') {
      targetPos.current.set(liveRobotPos.current.x + 5.1, 4.5, liveRobotPos.current.z + 5.1);
      targetLook.current.set(liveRobotPos.current.x, 0.45, liveRobotPos.current.z);
    } else if (activeControl === 'drone') {
      targetPos.current.set(
        liveDronePos.current.x + 4.35,
        Math.max(2.6, liveDronePos.current.y + 2.25),
        liveDronePos.current.z + 4.35
      );
      targetLook.current.set(
        liveDronePos.current.x,
        liveDronePos.current.y,
        liveDronePos.current.z
      );
    } else {
      const bank = isMobile ? STUDIO_STOP_FRAMINGS_MOBILE : STUDIO_STOP_FRAMINGS_DESKTOP;
      const frame = bank[Math.min(activeStop, bank.length - 1)] ?? bank[0];
      // Very subtle max ~2-degree mouse parallax preserving exact reference composition
      const parallax = reducedMotion || isMobile ? 0 : activeStop === 0 ? 0.24 : 0.09;
      targetPos.current.set(
        frame.pos[0] + pointerOffset.current.x * parallax,
        frame.pos[1] - pointerOffset.current.y * parallax * 0.65,
        frame.pos[2] - pointerOffset.current.x * parallax
      );
      targetLook.current.set(frame.target[0], frame.target[1], frame.target[2]);
    }

    const lerpSpeed = reducedMotion ? 1 : 4.2 * dt;
    camera.position.lerp(targetPos.current, lerpSpeed);
    lookAtVec.current.lerp(targetLook.current, lerpSpeed);
    camera.lookAt(lookAtVec.current);
  });

  const handleSelectWithAudio = (stopIdx: number) => {
    onSelectStop(stopIdx);
    if (stopIdx === 1) onAudioCue?.('drone');
    else if (stopIdx === 4) onAudioCue?.('cnc');
    else if (stopIdx === 7) onAudioCue?.('robot');
  };

  return (
    <group>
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
        isControllingDrone={activeControl === 'drone'}
        driveInputRef={driveInputRef}
        keysPressed={keysPressed}
        reducedMotion={reducedMotion}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
        onDronePose={(p) => liveDronePos.current.copy(p)}
      />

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
        isControllingRobot={activeControl === 'rover'}
        driveInputRef={driveInputRef}
        keysPressed={keysPressed}
        reducedMotion={reducedMotion}
        onSelectStop={handleSelectWithAudio}
        onHoverStop={setHoveredObj}
        onRobotPose={(p) => liveRobotPos.current.copy(p)}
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
      camera={{ position: [9.55, 6.65, 9.55], fov: 29, near: 0.1, far: 65 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.96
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
