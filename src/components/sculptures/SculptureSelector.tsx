import React from 'react';
import { SculptureId } from '../../types/portfolio';
import { ModelLoader } from '../three/ModelLoader';
import { SculptureAgriShield } from './SculptureAgriShield';
import { SculptureNeuroML } from './SculptureNeuroML';
import { SculptureFallDetection } from './SculptureFallDetection';
import { SculptureCNCMachine } from './SculptureCNCMachine';
import { SculptureHostelBuilding } from './SculptureHostelBuilding';
import { SculptureAnswerAuditor } from './SculptureAnswerAuditor';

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
      case 'agri-landscape':
        return <SculptureAgriShield active={active} reducedMotion={reducedMotion} />;
      case 'neural-brain':
        return <SculptureNeuroML active={active} reducedMotion={reducedMotion} />;
      case 'fall-robot':
        return <SculptureFallDetection active={active} reducedMotion={reducedMotion} />;
      case 'cnc-machine':
        return <SculptureCNCMachine active={active} reducedMotion={reducedMotion} />;
      case 'hostel-building':
        return <SculptureHostelBuilding active={active} reducedMotion={reducedMotion} />;
      case 'auditor-core':
        return <SculptureAnswerAuditor active={active} reducedMotion={reducedMotion} />;
    }
  };

  return <ModelLoader glbPath={glbPath} fallback={renderProcedural()} />;
};
