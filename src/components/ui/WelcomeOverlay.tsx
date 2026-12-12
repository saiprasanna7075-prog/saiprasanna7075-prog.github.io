import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { PROFILE_CONFIG } from '../../config/profile.config';

interface WelcomeOverlayProps {
  portalOpening: boolean;
  onEnterUniverse: () => void;
  onExploreProjects: () => void;
  onSkipIntro: () => void;
}

export const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({
  portalOpening,
  onEnterUniverse,
  onExploreProjects,
  onSkipIntro
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: portalOpening ? 0 : 1 }}
      transition={{ duration: 0.7 }}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-6 py-20 md:px-12"
    >
      {/* Top Brand Header */}
      <div className="flex flex-col items-center text-center mt-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#050508]/75 px-4 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span className="font-mono-tech text-[11px] tracking-[0.26em] text-[#D4AF37]">
            {PROFILE_CONFIG.brandName}
          </span>
        </div>
      </div>

      {/* Bottom Typography & Action Controls */}
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center mb-4">
        <p className="font-mono-tech text-xs tracking-[0.22em] text-[#00E5FF] uppercase mb-2">
          {PROFILE_CONFIG.identity}
        </p>

        <h1 className="font-cinzel text-2xl sm:text-3xl md:text-4xl font-bold tracking-[0.14em] text-[#F5F5F7] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          {PROFILE_CONFIG.fullName}
        </h1>

        <p className="mt-2 font-display text-base sm:text-xl text-[#F5F5F7]/85">
          {PROFILE_CONFIG.tagline}
        </p>

        <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnterUniverse}
            className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#00E5FF] via-[#8B5CF6] to-[#D4AF37] p-[1.5px] shadow-[0_0_32px_rgba(0,229,255,0.35)] transition-transform hover:scale-105 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#050508]/95 px-6 py-3 font-display text-sm font-semibold text-[#F5F5F7] group-hover:bg-[#050508]/75">
              Enter My Universe
              <ArrowRight className="h-4 w-4 text-[#00E5FF] transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          <button
            type="button"
            onClick={onExploreProjects}
            className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/40 bg-[#050508]/80 px-5 py-3 font-display text-sm font-medium text-[#F5F5F7] backdrop-blur-md transition hover:border-[#00E5FF] hover:bg-[#00E5FF]/10 cursor-pointer"
          >
            <Compass className="h-4 w-4 text-[#00E5FF]" />
            Explore Projects
          </button>

          <a
            href={PROFILE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#050508]/80 px-5 py-3 font-display text-sm font-medium text-[#F5F5F7] backdrop-blur-md transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
          >
            <GitHubIcon className="h-4 w-4" />
            GitHub Profile
          </a>

          <button
            type="button"
            onClick={onSkipIntro}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-3 font-mono-tech text-xs text-[#F5F5F7]/70 backdrop-blur-md transition hover:border-white/30 hover:text-[#F5F5F7] cursor-pointer"
          >
            Skip Introduction
          </button>
        </div>
      </div>
    </motion.div>
  );
};
