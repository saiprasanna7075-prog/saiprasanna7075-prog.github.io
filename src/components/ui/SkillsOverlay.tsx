import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Orbit, X } from 'lucide-react';
import { SKILLS_GALAXY } from '../../config/profile.config';
import { SkillPlanetConfig } from '../../types/portfolio';

interface SkillsOverlayProps {
  selectedSkill: SkillPlanetConfig | null;
  onSelectSkill: (skill: SkillPlanetConfig | null) => void;
}

export const SkillsOverlay: React.FC<SkillsOverlayProps> = ({ selectedSkill, onSelectSkill }) => {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 bottom-4 z-20 flex flex-col justify-between px-4 md:px-8">
      <div className="mx-auto text-center">
        <div className="glass-panel inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono-tech text-[11px] tracking-widest text-[#00E5FF]">
          <Orbit className="h-3.5 w-3.5 text-[#D4AF37]" />
          SKILLS GALAXY · CLICK ANY PLANET TO INSPECT
        </div>
      </div>

      {/* Selected Planet Info */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            key={selectedSkill.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="glass-panel pointer-events-auto mx-auto mb-3 w-full max-w-md rounded-2xl p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono-tech text-[10.5px] tracking-widest text-[#D4AF37] uppercase">
                  {selectedSkill.category}
                </div>
                <h3 className="font-display text-lg font-bold text-[#F5F5F7]">
                  {selectedSkill.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectSkill(null)}
                className="rounded-full p-1 text-[#F5F5F7]/60 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close skill info"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#F5F5F7]/80">
              {selectedSkill.summary}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Planet Selector */}
      <div className="pointer-events-auto mx-auto flex max-w-4xl flex-wrap justify-center gap-1.5">
        {SKILLS_GALAXY.map((skill) => {
          const active = selectedSkill?.id === skill.id;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => onSelectSkill(skill)}
              className={`rounded-full border px-3 py-1 font-mono-tech text-[11px] backdrop-blur-md transition cursor-pointer ${
                active
                  ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#00E5FF]'
                  : 'border-white/15 bg-[#050508]/80 text-[#F5F5F7]/80 hover:border-[#D4AF37]/60'
              }`}
            >
              {skill.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
