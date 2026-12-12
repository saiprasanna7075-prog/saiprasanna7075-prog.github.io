import React, { Suspense } from 'react';
import { useGLTF } from '@react-three/drei';

interface GlbModelProps {
  url: string;
  scale?: number;
}

function GlbInner({ url, scale = 1 }: GlbModelProps) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene.clone()} scale={scale} />;
}

interface ModelLoaderProps {
  glbPath?: string | null;
  fallback: React.ReactNode;
  scale?: number;
}

/**
 * Blender-compatible GLB/GLTF model wrapper.
 * Renders any custom `.glb` exported from Blender when `glbPath` is configured,
 * falling back seamlessly to the procedural Three.js sculpture.
 */
export const ModelLoader: React.FC<ModelLoaderProps> = ({ glbPath, fallback, scale = 1 }) => {
  if (!glbPath) {
    return <>{fallback}</>;
  }

  return (
    <Suspense fallback={fallback}>
      <GlbInner url={glbPath} scale={scale} />
    </Suspense>
  );
};
