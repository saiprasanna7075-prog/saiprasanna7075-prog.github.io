import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Sparkles } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile.config';

export const AboutOverlay: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pointer-events-none fixed inset-x-0 top-20 bottom-6 z-20 flex flex-col justify-between px-4 md:px-8"
    >
      {/* Top Education Banner */}
      <div className="mx-auto max-w-2xl text-center">
        <div className="glass-gold pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-[#D4AF37]">
          <GraduationCap className="h-4 w-4" />
          <span className="font-mono-tech">{PROFILE_CONFIG.education.degree}</span>
        </div>
        <h2 className="mt-2 font-cinzel text-xl md:text-2xl font-bold tracking-wider text-[#F5F5F7]">
          {PROFILE_CONFIG.education.institution}
        </h2>
      </div>

      {/* Surrounding Holographic Cards */}
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PROFILE_CONFIG.aboutHighlights.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="glass-panel pointer-events-auto rounded-2xl p-4"
          >
            <div className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-widest text-[#00E5FF] uppercase">
              <Sparkles className="h-3 w-3 text-[#D4AF37]" />
              {item.label}
            </div>
            <h3 className="mt-1 font-display text-sm font-bold text-[#F5F5F7]">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#F5F5F7]/75">{item.detail}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
