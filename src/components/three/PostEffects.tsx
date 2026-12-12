import React from 'react';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { QualityProfile } from '../../utils/quality';

interface PostEffectsProps {
  quality: QualityProfile;
}

export const PostEffects: React.FC<PostEffectsProps> = ({ quality }) => {
  if (!quality.bloom) return null;

  return (
    <EffectComposer multisampling={quality.level === 'ultra' ? 4 : 0}>
      <Bloom
        intensity={quality.level === 'ultra' ? 0.85 : 0.65}
        luminanceThreshold={0.42}
        luminanceSmoothing={0.85}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.18} darkness={0.62} />
    </EffectComposer>
  );
};
