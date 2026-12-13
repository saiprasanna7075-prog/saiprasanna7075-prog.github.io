import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitFork,
  Info,
  Rotate3D,
  Star
} from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { EnrichedProject } from '../../types/portfolio';

interface ProjectInspectorProps {
  projects: EnrichedProject[];
  selectedProject: EnrichedProject | null;
  onSelectProject: (proj: EnrichedProject) => void;
  onReturnToExhibition: () => void;
}

export const ProjectInspector: React.FC<ProjectInspectorProps> = ({
  projects,
  selectedProject,
  onSelectProject,
  onReturnToExhibition
}) => {
  const currentIndex = selectedProject
    ? projects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const handleCycle = (delta: number) => {
    if (!projects.length) return;
    const nextIdx =
      currentIndex < 0 ? 0 : (currentIndex + delta + projects.length) % projects.length;
    onSelectProject(projects[nextIdx]);
  };

  return (
    <>
      {/* Selected Sculpture Holographic Panel */}
      <AnimatePresence>
        {selectedProject && (
          <motion.aside
            key={selectedProject.id}
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 36 }}
            transition={{ duration: 0.35 }}
            className="glass-panel fixed right-4 top-20 bottom-20 z-30 flex w-[calc(100vw-2rem)] max-w-md flex-col rounded-2xl p-5 md:right-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
              <div>
                <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[#00E5FF]">
                  PROJECT {String(selectedProject.index).padStart(2, '0')} · {selectedProject.category}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#F5F5F7]">
                  {selectedProject.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onReturnToExhibition}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1.5 font-mono-tech text-[11px] text-[#00E5FF] transition hover:bg-[#00E5FF]/20 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return
              </button>
            </div>

            {/* Interactive 3D Hint */}
            <div className="mt-2.5 flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5 text-[11px] text-[#F5F5F7]/75">
              <span className="inline-flex items-center gap-1.5 font-mono-tech">
                <Rotate3D className="h-3.5 w-3.5 text-[#D4AF37]" />
                Drag on canvas to rotate &amp; inspect 3D sculpture
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleCycle(-1)}
                  className="rounded p-1 hover:bg-white/10 cursor-pointer"
                  aria-label="Previous Project"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCycle(1)}
                  className="rounded p-1 hover:bg-white/10 cursor-pointer"
                  aria-label="Next Project"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Scrollable Project Details */}
            <div className="custom-scroll mt-3 flex-1 space-y-4 overflow-y-auto pr-1 text-sm">
              <p className="leading-relaxed text-[#F5F5F7]/85">{selectedProject.description}</p>

              {/* GitHub Live Stats if mapped */}
              {selectedProject.githubRepo && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 px-3.5 py-2.5 font-mono-tech text-xs">
                  <span className="text-[#D4AF37] font-semibold">
                    {selectedProject.githubRepo.name}
                  </span>
                  {selectedProject.githubRepo.language && (
                    <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-[#F5F5F7]">
                      {selectedProject.githubRepo.language}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[#F5F5F7]/80">
                    <Star className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {selectedProject.githubRepo.stargazers_count}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#F5F5F7]/80">
                    <GitFork className="h-3.5 w-3.5 text-[#00E5FF]" />
                    {selectedProject.githubRepo.forks_count}
                  </span>
                </div>
              )}

              <div>
                <h3 className="font-mono-tech text-[11px] tracking-widest text-[#00E5FF] uppercase mb-1.5">
                  Objectives
                </h3>
                <ul className="space-y-1 text-xs text-[#F5F5F7]/80 list-disc pl-4">
                  {selectedProject.objectives.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono-tech text-[11px] tracking-widest text-[#8B5CF6] uppercase mb-1.5">
                  Methodology
                </h3>
                <ul className="space-y-1 text-xs text-[#F5F5F7]/80 list-disc pl-4">
                  {selectedProject.methodology.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono-tech text-[11px] tracking-widest text-[#D4AF37] uppercase mb-1.5">
                  Technologies
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-mono-tech text-[11px] text-[#F5F5F7]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[#D4AF37] mb-1">
                  <Info className="h-3.5 w-3.5" />
                  Verification &amp; Status
                </div>
                <p className="text-xs leading-relaxed text-[#F5F5F7]/75">
                  {selectedProject.resultsNote}
                </p>
                {selectedProject.verificationNote && (
                  <p className="mt-1.5 text-[11px] font-mono-tech text-[#00E5FF]/85">
                    Review Note: {selectedProject.verificationNote}
                  </p>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3.5">
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/50 px-4 py-2.5 font-display text-xs font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/25"
                >
                  <GitHubIcon className="h-4 w-4" />
                  View GitHub Repository
                </a>
              )}
              {selectedProject.resolvedLiveUrl && (
                <a
                  href={selectedProject.resolvedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 px-4 py-2.5 font-display text-xs font-semibold text-[#D4AF37] transition hover:bg-[#D4AF37]/25"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              )}
              <button
                type="button"
                onClick={onReturnToExhibition}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 font-mono-tech text-xs text-[#F5F5F7]/85 transition hover:border-white/30 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to Exhibition
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Quick-Select Museum Strip */}
      <div className="pointer-events-none fixed bottom-3 left-0 right-0 z-20 flex justify-center px-3">
        <div className="pointer-events-auto glass-panel custom-scroll flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full px-3 py-1.5">
          {projects.map((proj) => {
            const active = selectedProject?.id === proj.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj)}
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono-tech text-[10.5px] transition cursor-pointer ${
                  active
                    ? 'bg-[#00E5FF] text-[#050508] font-bold'
                    : 'text-[#F5F5F7]/75 hover:bg-white/10 hover:text-[#F5F5F7]'
                }`}
              >
                {String(proj.index).padStart(2, '0')} · {proj.shortTitle}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
