import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from './Materials';

/**
 * Safe procedural PMREM studio environment map built directly with Three.js
 * PMREMGenerator — avoids @react-three/drei EnvironmentPortal's React 19
 * createPortal/cubeCamera null-ref crash and requires zero external HDR fetches.
 */
export const StudioEnvironment: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#050508');

    const addPanel = (
      color: string,
      intensity: number,
      pos: [number, number, number],
      scale: [number, number, number]
    ) => {
      const geo = new THREE.BoxGeometry(scale[0], scale[1], scale[2]);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity)
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
      return { geo, mat };
    };

    const p1 = addPanel(PALETTE.cyan, 2.5, [-10, 6, -8], [10, 4, 0.5]);
    const p2 = addPanel(PALETTE.purple, 2.2, [10, 6, -8], [10, 4, 0.5]);
    const p3 = addPanel(PALETTE.gold, 2.0, [0, 12, 4], [8, 8, 0.5]);
    const p4 = addPanel(PALETTE.pearl, 1.4, [0, 4, 12], [12, 3, 0.5]);

    const renderTarget = pmrem.fromScene(envScene, 0.04);
    const prevEnv = scene.environment;
    scene.environment = renderTarget.texture;

    return () => {
      scene.environment = prevEnv;
      renderTarget.dispose();
      pmrem.dispose();
      [p1, p2, p3, p4].forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
    };
  }, [gl, scene]);

  return null;
};
