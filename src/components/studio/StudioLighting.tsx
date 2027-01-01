import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { StudioEnvironment } from '../../types/portfolio';
import { STUDIO_ENV_CONFIG } from '../../config/studio.config';

interface StudioLightingProps {
  envMode: StudioEnvironment;
  isDark: boolean;
  shadowMapSize: number;
  shadows: boolean;
  envResolution: number;
  deskLampOn: boolean;
  floorLampLevel: number;
}

export const StudioLighting: React.FC<StudioLightingProps> = ({
  envMode,
  isDark,
  shadowMapSize,
  shadows,
  envResolution,
  deskLampOn,
  floorLampLevel
}) => {
  const cfg = STUDIO_ENV_CONFIG[envMode];
  const dayBoost = isDark ? 1 : 1.38;

  return (
    <group name="StudioLightingRig">
      {/* Studio Environment IBL Reflections for Aluminum, Glass & Walnut */}
      <Environment resolution={envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#ffe3c2"
          position={[-4, 4, 2]}
          scale={[5, 3, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color={envMode === 'morning' ? '#d4e8ff' : '#9ab4ea'}
          position={[0, 5, -4]}
          scale={[6, 2, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.1}
          color="#ffb566"
          position={[3, 3, 3]}
          scale={2.5}
          target={[0, 1, 0]}
        />
      </Environment>

      {/* Atmospheric Fill Matching Reference Warm-vs-Cool Balance */}
      <ambientLight
        intensity={cfg.ambientIntensity * dayBoost}
        color={cfg.ambientColor}
      />
      <hemisphereLight
        args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity * dayBoost]}
      />

      {/* Primary Key Shadow Light */}
      <directionalLight
        position={cfg.sunPos}
        intensity={cfg.sunIntensity * dayBoost}
        color={cfg.sunColor}
        castShadow={shadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0003}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />

      {/* Window Exterior Atmospheric Light Spilling across Desk & Carpet */}
      <pointLight
        position={[-2.6, 2.25, -0.05]}
        intensity={cfg.windowLightIntensity * dayBoost}
        distance={6.8}
        decay={1.6}
        color={cfg.windowLightColor}
      />

      {/* Corner Tripod Floor Lamp Warm Golden Illumination */}
      <pointLight
        position={[-2.25, 1.75, -2.25]}
        intensity={4.2 * floorLampLevel * cfg.lampMultiplier}
        distance={7.5}
        decay={1.55}
        color="#ffb566"
      />

      {/* Left Workstation Swing-Arm Desk Lamp Spotlight */}
      {deskLampOn && (
        <spotLight
          position={[-2.36, 1.65, 1.0]}
          angle={0.85}
          penumbra={0.95}
          intensity={5.4 * cfg.lampMultiplier}
          distance={5.2}
          decay={1.6}
          color="#ffaa58"
        />
      )}

      {/* Right Bookshelves Warm Under-Shelf LED Glow */}
      <pointLight
        position={[1.25, 2.25, -2.55]}
        intensity={2.2 * cfg.lampMultiplier}
        distance={4.8}
        decay={1.7}
        color="#ffb566"
      />

      {/* Enclosed CNC Mill Interior Illumination */}
      <pointLight
        position={[1.9, 1.48, -2.35]}
        intensity={1.65 * cfg.lampMultiplier}
        distance={3.2}
        decay={1.8}
        color="#ffe6c4"
      />

      {/* Front-Right Hostel Campus Table Soft Rim Accent */}
      <pointLight
        position={[1.52, 1.75, 1.48]}
        intensity={1.15 * cfg.lampMultiplier}
        distance={4.4}
        decay={1.8}
        color="#ffb878"
      />
    </group>
  );
};
