import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { SKILLS_GALAXY } from '../../config/profile.config';
import { SkillPlanetConfig } from '../../types/portfolio';
import { PALETTE } from '../three/Materials';

interface SkillsGalaxyProps {
  selectedSkill: SkillPlanetConfig | null;
  onSelectSkill: (skill: SkillPlanetConfig) => void;
  reducedMotion: boolean;
}

export const SkillsGalaxy: React.FC<SkillsGalaxyProps> = ({
  selectedSkill,
  onSelectSkill,
  reducedMotion
}) => {
  const sunRef = useRef<THREE.Mesh | null>(null);
  const planetRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (sunRef.current && !reducedMotion) {
      sunRef.current.rotation.y = t * 0.35;
    }

    SKILLS_GALAXY.forEach((skill, idx) => {
      const grp = planetRefs.current[idx];
      if (!grp) return;
      const baseAngle = (idx / SKILLS_GALAXY.length) * Math.PI * 2;
      const angle = reducedMotion ? baseAngle : baseAngle + t * skill.orbitSpeed * 0.55;
      grp.position.x = Math.cos(angle) * skill.orbitRadius;
      grp.position.z = Math.sin(angle) * skill.orbitRadius;
      grp.position.y = Math.sin(angle) * skill.orbitRadius * Math.sin(skill.inclination);
      if (!reducedMotion) {
        grp.rotation.y = t * 0.5 + idx;
      }
    });
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Central Star Representing Sai */}
      <mesh ref={sunRef} position={[0, 0, 0]}>
        <sphereGeometry args={[2.0, 48, 48]} />
        <meshStandardMaterial
          color={PALETTE.gold}
          emissive={PALETTE.gold}
          emissiveIntensity={1.15}
          metalness={0.4}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.65, 0.04, 16, 96]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={0.65} />
      </mesh>
      <Html position={[0, 2.65, 0]} center distanceFactor={24} style={{ pointerEvents: 'none' }}>
        <div className="px-3 py-1 rounded-full bg-[#050508]/85 border border-[#D4AF37]/50 text-[#D4AF37] font-mono-tech text-xs tracking-widest whitespace-nowrap">
          SAI · CORE STAR
        </div>
      </Html>

      {/* Orbit Paths & 10 Skill Planets */}
      {SKILLS_GALAXY.map((skill, idx) => {
        const isSelected = selectedSkill?.id === skill.id;
        return (
          <React.Fragment key={skill.id}>
            <mesh rotation={[Math.PI / 2 - skill.inclination, 0, 0]}>
              <ringGeometry args={[skill.orbitRadius - 0.02, skill.orbitRadius + 0.02, 128]} />
              <meshBasicMaterial
                color={isSelected ? skill.color : '#334155'}
                transparent
                opacity={isSelected ? 0.75 : 0.3}
                side={THREE.DoubleSide}
              />
            </mesh>

            <group
              ref={(el) => {
                planetRefs.current[idx] = el;
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSkill(skill);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh scale={isSelected ? 1.3 : 1}>
                <sphereGeometry args={[skill.radius, 32, 32]} />
                <meshStandardMaterial
                  color={skill.color}
                  emissive={skill.color}
                  emissiveIntensity={isSelected ? 0.95 : 0.45}
                  metalness={0.55}
                  roughness={0.28}
                />
              </mesh>
              {skill.hasRing && (
                <mesh rotation={[Math.PI / 2.6, 0.3, 0]}>
                  <torusGeometry args={[skill.radius * 1.65, 0.03, 12, 48]} />
                  <meshBasicMaterial color={skill.accent} transparent opacity={0.75} />
                </mesh>
              )}
              <Html
                position={[0, skill.radius + 0.55, 0]}
                center
                distanceFactor={26}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`px-2 py-0.5 rounded-md font-mono-tech text-[11px] whitespace-nowrap border ${
                    isSelected
                      ? 'bg-[#050508]/95 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#050508]/80 border-white/15 text-[#F5F5F7]'
                  }`}
                >
                  {skill.name}
                </div>
              </Html>
            </group>
          </React.Fragment>
        );
      })}
    </group>
  );
};
