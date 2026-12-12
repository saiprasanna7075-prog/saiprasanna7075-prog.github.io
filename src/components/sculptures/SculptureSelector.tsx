import React from 'react';
import { SculptureId } from '../../types/portfolio';
import { ModelLoader } from '../three/ModelLoader';
import { Project01Heart } from './Project01Heart';
import { Project02FallRobot } from './Project02FallRobot';
import { Project03WineML } from './Project03WineML';
import { Project04CareBridge } from './Project04CareBridge';
import { Project05ResilienceEarth } from './Project05ResilienceEarth';
import { Project06RainTurbine } from './Project06RainTurbine';
import { Project07PolymerChain } from './Project07PolymerChain';
import { Project08FarmersPlant } from './Project08FarmersPlant';
import { Project09CareerBriefcase } from './Project09CareerBriefcase';
import { Project10ProteinNetwork } from './Project10ProteinNetwork';
import { Project11AcademicCap } from './Project11AcademicCap';

interface SculptureSelectorProps {
  sculptureId: SculptureId;
  glbPath?: string | null;
  active: boolean;
  reducedMotion: boolean;
}

export const SculptureSelector: React.FC<SculptureSelectorProps> = ({
  sculptureId,
  glbPath,
  active,
  reducedMotion
}) => {
  const renderProcedural = () => {
    switch (sculptureId) {
      case 'ecg-heart':
        return <Project01Heart active={active} reducedMotion={reducedMotion} />;
      case 'fall-robot':
        return <Project02FallRobot active={active} reducedMotion={reducedMotion} />;
      case 'wine-ml':
        return <Project03WineML active={active} reducedMotion={reducedMotion} />;
      case 'carebridge-capsule':
        return <Project04CareBridge active={active} reducedMotion={reducedMotion} />;
      case 'resilience-earth':
        return <Project05ResilienceEarth active={active} reducedMotion={reducedMotion} />;
      case 'rain-turbine':
        return <Project06RainTurbine active={active} reducedMotion={reducedMotion} />;
      case 'polymer-chain':
        return <Project07PolymerChain active={active} reducedMotion={reducedMotion} />;
      case 'farmers-plant':
        return <Project08FarmersPlant active={active} reducedMotion={reducedMotion} />;
      case 'career-briefcase':
        return <Project09CareerBriefcase active={active} reducedMotion={reducedMotion} />;
      case 'protein-network':
        return <Project10ProteinNetwork active={active} reducedMotion={reducedMotion} />;
      case 'academic-cap':
        return <Project11AcademicCap active={active} reducedMotion={reducedMotion} />;
    }
  };

  return <ModelLoader glbPath={glbPath} fallback={renderProcedural()} />;
};
