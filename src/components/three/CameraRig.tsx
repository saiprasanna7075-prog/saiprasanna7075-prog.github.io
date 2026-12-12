import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { EnrichedProject, SectionId } from '../../types/portfolio';

interface CameraRigProps {
  section: SectionId;
  selectedProject: EnrichedProject | null;
  portalTransitioning: boolean;
  reducedMotion: boolean;
}

const SECTION_VIEWS: Record<SectionId, { pos: [number, number, number]; target: [number, number, number] }> = {
  welcome: { pos: [0, 1.2, 16.5], target: [0, 0.6, 0] },
  exhibition: { pos: [0, 12.5, 29.5], target: [0, 1.6, 0] },
  about: { pos: [0, 3.2, 12.2], target: [0, 2.0, 0] },
  skills: { pos: [0, 15.5, 26.0], target: [0, 0, 0] },
  contact: { pos: [0, 3.4, 11.5], target: [0, 1.6, 0] }
};

export const CameraRig: React.FC<CameraRigProps> = ({
  section,
  selectedProject,
  portalTransitioning,
  reducedMotion
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const targetVec = useRef(new THREE.Vector3(0, 0.6, 0));
  const isAnimating = useRef(false);

  useEffect(() => {
    const duration = reducedMotion ? 0.05 : portalTransitioning ? 1.85 : 1.35;

    let destPos: [number, number, number];
    let destTarget: [number, number, number];

    if (section === 'exhibition' && selectedProject) {
      const [px, py, pz] = selectedProject.position;
      const dir = new THREE.Vector3(px, 0, pz);
      if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
      dir.normalize();
      // Position camera slightly outside/above pedestal facing inward or from center outward cleanly
      const camOffset = dir.clone().multiplyScalar(5.8);
      destPos = [px + camOffset.x, py + 3.2, pz + camOffset.z];
      destTarget = [px, py + 2.1, pz];
    } else {
      const view = SECTION_VIEWS[section];
      destPos = view.pos;
      destTarget = view.target;
    }

    isAnimating.current = true;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(targetVec.current);

    gsap.to(camera.position, {
      x: destPos[0],
      y: destPos[1],
      z: destPos[2],
      duration,
      ease: 'power3.inOut',
      onComplete: () => {
        isAnimating.current = false;
      }
    });

    gsap.to(targetVec.current, {
      x: destTarget[0],
      y: destTarget[1],
      z: destTarget[2],
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.copy(targetVec.current);
          controlsRef.current.update();
        } else {
          camera.lookAt(targetVec.current);
        }
      }
    });
  }, [section, selectedProject, portalTransitioning, reducedMotion, camera]);

  useFrame((state) => {
    if (isAnimating.current || reducedMotion) return;

    // Gentle mouse parallax on Welcome & Contact when not inspecting a model
    if (section === 'welcome' && !portalTransitioning) {
      const mx = state.pointer.x * 1.1;
      const my = state.pointer.y * 0.55;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, mx, 0.035);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.2 + my, 0.035);
      camera.lookAt(0, 0.6, 0);
    }
  });

  const enableOrbit = section !== 'welcome';

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enableOrbit}
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={3.2}
      maxDistance={46}
      maxPolarAngle={Math.PI * 0.48}
      minPolarAngle={0.18}
    />
  );
};
