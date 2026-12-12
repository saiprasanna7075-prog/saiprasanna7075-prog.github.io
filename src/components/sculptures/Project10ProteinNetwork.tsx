import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../three/Materials';

interface SculptureProps {
  active: boolean;
  reducedMotion: boolean;
}

export const Project10ProteinNetwork: React.FC<SculptureProps> = ({ active, reducedMotion }) => {
  const rootRef = useRef<THREE.Group | null>(null);

  const clusters = useMemo(
    () => [
      { pos: [0, 0.15, 0] as [number, number, number], color: PALETTE.cyan, scale: 0.42 },
      { pos: [-0.85, 0.55, 0.35] as [number, number, number], color: PALETTE.purple, scale: 0.28 },
      { pos: [0.85, 0.45, -0.35] as [number, number, number], color: PALETTE.gold, scale: 0.28 },
      { pos: [-0.55, -0.65, -0.45] as [number, number, number], color: '#10b981', scale: 0.26 },
      { pos: [0.65, -0.6, 0.45] as [number, number, number], color: '#fb7185', scale: 0.26 }
    ],
    []
  );

  const filamentGeo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 1; i < clusters.length; i++) {
      pts.push(...clusters[0].pos, ...clusters[i].pos);
    }
    pts.push(...clusters[1].pos, ...clusters[2].pos);
    pts.push(...clusters[3].pos, ...clusters[4].pos);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [clusters]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.rotation.y = t * (active ? 0.55 : 0.25);
      rootRef.current.rotation.x = Math.sin(t * 0.4) * 0.12;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Interconnected Biological Filaments */}
      <lineSegments geometry={filamentGeo}>
        <lineBasicMaterial color={PALETTE.cyan} transparent opacity={0.75} />
      </lineSegments>

      {/* Folded Protein Ribbon Complexes */}
      {clusters.map((c, idx) => (
        <group key={idx} position={c.pos}>
          <mesh scale={c.scale}>
            <torusKnotGeometry args={[0.95, 0.24, 72, 12, 2, 3]} />
            <meshPhysicalMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={0.45}
              roughness={0.25}
              metalness={0.4}
              clearcoat={0.8}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshBasicMaterial color={PALETTE.pearl} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
