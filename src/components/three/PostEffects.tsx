import React from 'react';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { QualityProfile } from '../../utils/quality';

interface PostEffectsProps {
  quality: QualityProfile;
}

class EffectsGuard extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export const PostEffects: React.FC<PostEffectsProps> = ({ quality }) => {
  if (!quality.bloom) return null;

  return (
    <EffectsGuard>
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={quality.level === 'ultra' ? 0.8 : 0.6}
          luminanceThreshold={0.45}
          luminanceSmoothing={0.85}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.18} darkness={0.58} />
      </EffectComposer>
    </EffectsGuard>
  );
};
