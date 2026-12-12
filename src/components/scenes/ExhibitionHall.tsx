import React, { useMemo, useState } from 'react';
import { Float, Html, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { EnrichedProject } from '../../types/portfolio';
import { QualityProfile } from '../../utils/quality';
import { getCircuitFloorTexture, PALETTE } from '../three/Materials';
import { SculptureSelector } from '../sculptures/SculptureSelector';

interface ExhibitionHallProps {
  projects: EnrichedProject[];
  selectedProject: EnrichedProject | null;
  onSelectProject: (project: EnrichedProject) => void;
  quality: QualityProfile;
  reducedMotion: boolean;
}

export const ExhibitionHall: React.FC<ExhibitionHallProps> = ({
  projects,
  selectedProject,
  onSelectProject,
  quality,
  reducedMotion
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const floorTex = useMemo(() => getCircuitFloorTexture(), []);

  return (
    <group>
      {/* Reflective Black Museum Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow={quality.shadows}>
        <circleGeometry args={[48, 64]} />
        {quality.useReflector ? (
          <MeshReflectorMaterial
            blur={[280, 90]}
            resolution={quality.reflectorResolution}
            mixBlur={0.9}
            mixStrength={22}
            roughness={0.35}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#070810"
            metalness={0.75}
            mirror={0.45}
          />
        ) : (
          <meshStandardMaterial map={floorTex} color="#090b14" metalness={0.8} roughness={0.28} />
        )}
      </mesh>

      {/* Illuminated Museum Promenade Rings & Radial Pathways */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[1.38, 1, 1]}>
        <ringGeometry args={[12.85, 13.02, 128]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[4.2, 4.32, 64]} />
        <meshBasicMaterial color={PALETTE.gold} transparent opacity={0.45} />
      </mesh>

      {/* Center Museum Emblem Pillar */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[2.2, 2.5, 0.5, 8]} />
          <meshStandardMaterial color="#0d101d" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <octahedronGeometry args={[0.75, 0]} />
          <meshPhysicalMaterial
            color={PALETTE.gold}
            emissive={PALETTE.gold}
            emissiveIntensity={0.45}
            metalness={0.95}
            roughness={0.18}
          />
        </mesh>
        <Html position={[0, 3.4, 0]} center distanceFactor={26} style={{ pointerEvents: 'none' }}>
          <div className="px-3.5 py-1 rounded-full bg-[#050508]/90 border border-[#D4AF37]/50 text-[#D4AF37] font-cinzel text-xs tracking-[0.22em] whitespace-nowrap">
            DIGITAL MUSEUM · 11 EXHIBITS
          </div>
        </Html>
      </group>

      {/* 11 Interactive Floating Project Chambers */}
      {projects.map((proj) => {
        const isSelected = selectedProject?.id === proj.id;
        const isHovered = hoveredId === proj.id;
        const active = isSelected || isHovered;

        return (
          <group
            key={proj.id}
            position={proj.position}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(proj);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(proj.id);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Illuminated Pathway Spoke */}
            <mesh
              position={[-proj.position[0] * 0.35, 0.015, -proj.position[2] * 0.35]}
              rotation={[0, Math.atan2(proj.position[0], proj.position[2]), 0]}
            >
              <boxGeometry args={[0.05, 0.01, Math.hypot(proj.position[0], proj.position[2]) * 0.7]} />
              <meshBasicMaterial color={active ? proj.accentColor : '#1e293b'} transparent opacity={active ? 0.85 : 0.45} />
            </mesh>

            {/* Floating Octagonal Pedestal */}
            <mesh position={[0, 0.25, 0]} castShadow={quality.shadows} receiveShadow={quality.shadows}>
              <cylinderGeometry args={[1.65, 1.95, 0.5, 8]} />
              <meshStandardMaterial color="#0b0d17" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.45, 1.62, 32]} />
              <meshBasicMaterial color={active ? proj.accentColor : PALETTE.gold} />
            </mesh>

            {/* Dedicated 3D Sculpture */}
            <Float
              speed={reducedMotion ? 0 : active ? 2.2 : 1.2}
              floatIntensity={reducedMotion ? 0 : 0.25}
              rotationIntensity={0}
            >
              <group position={[0, 2.05, 0]} scale={isSelected ? 1.12 : isHovered ? 1.08 : 1}>
                <SculptureSelector
                  sculptureId={proj.sculptureId}
                  glbPath={proj.glbPath}
                  active={active}
                  reducedMotion={reducedMotion}
                />
              </group>
            </Float>

            {/* Holographic Floating Title */}
            <Html
              position={[0, 4.15, 0]}
              center
              distanceFactor={24}
              style={{ pointerEvents: 'none' }}
            >
              <div
                className={`px-3 py-1 rounded-lg backdrop-blur-md border transition-all whitespace-nowrap text-center ${
                  isSelected
                    ? 'bg-[#050508]/95 border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                    : isHovered
                      ? 'bg-[#050508]/90 border-[#D4AF37]'
                      : 'bg-[#050508]/75 border-white/15'
                }`}
              >
                <div className="font-mono-tech text-[10px] tracking-widest text-[#00E5FF]">
                  PROJECT {String(proj.index).padStart(2, '0')}
                </div>
                <div className="font-display text-xs font-semibold text-[#F5F5F7]">
                  {proj.shortTitle}
                </div>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};
